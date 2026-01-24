// File: src/lib/builder/types.ts
// Shared types used across Builder UI components.
// (Avoid importing types from app routes like /app/builder/page to prevent Next.js build issues.)

export type PreviewStatus = "idle" | "forging" | "ready";

export type AppSpec = {
  appName: string;
  shortDescription: string;
  mainFeatures: string[];
};

export type SavedProject = {
  appId: string;
  appName: string;
  savedAt: string; // ISO
};
