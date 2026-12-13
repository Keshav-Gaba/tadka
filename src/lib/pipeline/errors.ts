/**
 * Every way the pipeline can stop, with the cook-facing copy (docs/design-system.md section 5).
 * Shared by the server (codes) and the client (copy and actions).
 */
export const PIPELINE_ERRORS = {
  invalid_url: {
    title: "That link doesn't look right.",
    body: "Paste a YouTube video or Short, or an Instagram Reel link.",
    actions: ["try_another"],
  },
  instagram_soon: {
    title: "Instagram Reels are coming in the next build.",
    body: "YouTube links work today, including Shorts.",
    actions: ["try_youtube", "sample"],
  },
  instagram_blocked: {
    title: "Instagram didn't let us read this Reel.",
    body: "YouTube links work best.",
    actions: ["try_youtube", "sample"],
  },
  unavailable: {
    title: "This video is private or no longer available.",
    body: "Check the link opens for you, or try another video.",
    actions: ["try_another"],
  },
  live: {
    title: "This is a live stream.",
    body: "We can read it once it has finished and been saved as a video.",
    actions: ["try_another"],
  },
  not_recipe: {
    title: "This doesn't look like a recipe video.",
    body: "We only turn cooking videos into recipes, so we didn't make one up.",
    actions: ["try_another", "sample"],
  },
  too_long: {
    title: "This video is over 25 minutes.",
    body: "We can't process videos that long yet.",
    actions: ["try_shorter"],
  },
  budget: {
    title: "We've hit today's limit for new recipes.",
    body: "Recipes already made still work, and so do the samples.",
    actions: ["sample"],
  },
  rate_limited: {
    title: "That's a lot of new recipes in an hour.",
    body: "Give it a little while. Recipes already made still open instantly.",
    actions: ["sample"],
  },
  model_failed: {
    title: "Something went wrong on our side.",
    body: "Your link is fine. Trying again usually works.",
    actions: ["retry", "sample"],
  },
} as const;

export type PipelineErrorCode = keyof typeof PIPELINE_ERRORS;
export type ErrorAction = (typeof PIPELINE_ERRORS)[PipelineErrorCode]["actions"][number];

export const STAGES = [
  { id: "find", label: "Finding the video" },
  { id: "read", label: "Reading the description" },
  { id: "watch", label: "Watching the video" },
  { id: "ingredients", label: "Writing down ingredients and amounts" },
  { id: "steps", label: "Writing steps and checkpoints" },
  { id: "check", label: "Checking amounts and safety notes" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];

export type PipelineEvent =
  | { type: "stage"; stage: StageId }
  | { type: "meta"; title: string | null; author: string | null; thumbnailUrl: string | null; durationSec: number | null }
  | { type: "done"; id: string; cached: boolean }
  | { type: "error"; code: PipelineErrorCode; detail?: string };
