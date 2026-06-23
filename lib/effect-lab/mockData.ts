/**
 * Reusable mock data for the Effect Lab preview sandbox.
 *
 * The Effect Lab is a preview/QA environment only — effects are authored in code.
 * These fixtures let every preview context (vitrine, collaborator card, full
 * profile, mobile) render a realistic, production-like experience without
 * touching real data. New preview contexts (event card, etc.) can reuse this.
 */

export type EffectLabMockBadge = {
  id: string;
  label: string;
  icon: string;
};

export type EffectLabMockCollaborator = {
  name: string;
  /** Short role/eyebrow shown above the name, e.g. "✦ COLABORADOR ✦". */
  tag: string;
  subtitle: string;
  description: string;
  badges: EffectLabMockBadge[];
  photoSrc: string;
};

/** Shared portrait used across all preview panels. */
export const EFFECT_LAB_PREVIEW_PHOTO =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80";

export const DEFAULT_MOCK_COLLABORATOR: EffectLabMockCollaborator = {
  name: "Harmony Day",
  tag: "✦ COLABORADOR ✦",
  subtitle: "Part of the creative team",
  description:
    "Creative cosplay collaborator and recurring participant in photography projects.",
  badges: [
    { id: "featured", label: "Featured", icon: "★" },
    { id: "verified", label: "Verified", icon: "✓" },
    { id: "collaborator", label: "Collaborator", icon: "✦" }
  ],
  photoSrc: EFFECT_LAB_PREVIEW_PHOTO
};
