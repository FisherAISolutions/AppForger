// File: apps/appforger-web/src/lib/github.ts

export type GeneratedFile = {
  path: string; // e.g. "src/app/page.tsx" (MUST be forward slashes)
  content: string;
};

type CommitToGitHubArgs = {
  owner: string;
  repo: string;
  branch: string; // e.g. "master" or "main"
  baseDir: string; // e.g. "apps/generated/<appId>"
  message: string;
  files: GeneratedFile[];
  token: string; // GitHub PAT
};

type GitHubRefResponse = {
  object: { sha: string };
};

type GitHubCommitResponse = {
  sha: string;
  tree: { sha: string };
};

function assertEnv(v: string | undefined, name: string) {
  if (!v) throw new Error(`Missing ${name}`);
}

function normalizePath(p: string) {
  const s = (p || "").trim().replace(/\\/g, "/");
  if (!s) throw new Error("Empty file path");
  if (s.startsWith("/")) throw new Error(`Invalid file path (absolute): ${s}`);
  if (s.includes("..")) throw new Error(`Invalid file path (traversal): ${s}`);
  return s;
}

function joinPosix(a: string, b: string) {
  const aa = a.replace(/\\/g, "/").replace(/\/+$/, "");
  const bb = b.replace(/\\/g, "/").replace(/^\/+/, "");
  return `${aa}/${bb}`;
}

async function ghFetch<T>(
  url: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Accept": "application/vnd.github+json",
      "Authorization": `Bearer ${token}`,
      "User-Agent": "AppForger",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GitHub API error ${res.status}: ${text || res.statusText}`);
  }

  return (await res.json()) as T;
}

/**
 * Commits files into an existing GitHub repo/branch under baseDir (monorepo pattern).
 * This uses Git trees + commits (no git CLI).
 */
export async function commitGeneratedAppToGitHub(args: CommitToGitHubArgs) {
  assertEnv(args.owner, "owner");
  assertEnv(args.repo, "repo");
  assertEnv(args.branch, "branch");
  assertEnv(args.baseDir, "baseDir");
  assertEnv(args.message, "message");
  assertEnv(args.token, "token");

  if (!Array.isArray(args.files) || args.files.length === 0) {
    throw new Error("No files provided");
  }

  const owner = args.owner;
  const repo = args.repo;
  const branch = args.branch;
  const token = args.token;

  const apiBase = `https://api.github.com/repos/${owner}/${repo}`;

  // 1) Get branch ref SHA
  const ref = await ghFetch<GitHubRefResponse>(
    `${apiBase}/git/ref/heads/${encodeURIComponent(branch)}`,
    token
  );

  const latestCommitSha = ref.object.sha;

  // 2) Get commit to find its tree SHA
  const latestCommit = await ghFetch<GitHubCommitResponse>(
    `${apiBase}/git/commits/${encodeURIComponent(latestCommitSha)}`,
    token
  );

  const baseTreeSha = latestCommit.tree.sha;

  // 3) Build the new tree entries
  const tree = args.files.map((f) => {
    const rel = normalizePath(f.path);
    const fullPath = joinPosix(args.baseDir, rel);

    return {
      path: fullPath,
      mode: "100644",
      type: "blob",
      content: String(f.content ?? ""),
    };
  });

  // 4) Create tree
  const newTree = await ghFetch<{ sha: string }>(
    `${apiBase}/git/trees`,
    token,
    {
      method: "POST",
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree,
      }),
    }
  );

  // 5) Create commit
  const newCommit = await ghFetch<{ sha: string }>(
    `${apiBase}/git/commits`,
    token,
    {
      method: "POST",
      body: JSON.stringify({
        message: args.message,
        tree: newTree.sha,
        parents: [latestCommitSha],
      }),
    }
  );

  // 6) Move branch ref to new commit
  await ghFetch<{ ok: boolean }>(
    `${apiBase}/git/refs/heads/${encodeURIComponent(branch)}`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify({
        sha: newCommit.sha,
        force: false,
      }),
    }
  );

  return {
    commitSha: newCommit.sha,
    baseDir: args.baseDir,
    branch,
    repo: `${owner}/${repo}`,
  };
}
