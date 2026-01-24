// src/lib/builder/types.ts

export type PreviewStatus = "idle" | "forging" | "ready";

export type AppSpec = {
  appName: string;
  shortDescription: string;
  mainFeatures: string[];
};

export type SavedProject = {
  appId: string;
  appName: string;
  savedAt: string;
};
