import { redirect } from "next/navigation";

type PageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

function firstString(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

export default function SignInRedirectPage({ searchParams }: PageProps) {
  const next = firstString(searchParams?.next);
  const prompt = firstString(searchParams?.prompt);

  const qs = new URLSearchParams();
  if (next) qs.set("next", next);
  if (prompt) qs.set("prompt", prompt);

  const url = qs.toString() ? `/login?${qs.toString()}` : "/login";
  redirect(url);
}
