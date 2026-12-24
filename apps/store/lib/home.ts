import "server-only";
import { z } from "zod";
import type { HomeSection } from "@kit/core";
import { getHome, getSetting } from "@kit/db";
import store from "@/store.config";
import { db } from "./db";

export const DRAFT = "home-draft";

/** "origin" changes when the whole draft is replaced, so the editor knows to start again. */
export interface HomeDraft {
  sections: HomeSection[];
  origin: string;
}

const text = (max: number) =>
  z.partialRecord(z.string(), z.string().max(max)).transform((value) =>
    Object.fromEntries(store.locales.map((l) => [l, (value[l] ?? "").trim()])),
  );
const filled = (value: Record<string, string>) => Object.values(value).some(Boolean);
const optionalText = (max: number) => text(max).optional().transform((value) => (value && filled(value) ? value : undefined));
/** An address inside the store or on a secure site. Anything else, such as "javascript:", is dropped. */
const address = z.string().max(500).optional().transform((value) => (value && /^(https:\/\/|\/(?![/\\]))\S*$/.test(value) ? value : undefined));
const hidden = z.boolean().optional();

const section = z.discriminatedUnion("type", [
  z.object({ type: z.literal("hero"), hidden, title: optionalText(200), text: optionalText(500), image: address }),
  z.object({ type: z.literal("categories"), hidden }),
  z.object({
    type: z.literal("products"),
    hidden,
    title: optionalText(200),
    category: z.string().max(100).optional().transform((v) => v || undefined),
    sale: z.boolean().optional(),
    limit: z.number().int().min(1).max(24).optional(),
  }),
  z.object({
    type: z.literal("banner"),
    hidden,
    title: text(200),
    text: optionalText(500),
    image: address,
    link: z.object({ href: address, label: text(100) }).optional()
      .transform((link) => (link?.href ? { href: link.href, label: link.label } : undefined)),
  }),
]);

/** Checks sections sent by the browser. JSON drops the undefined values, as the database does. */
export function parseSections(input: unknown): HomeSection[] {
  return JSON.parse(JSON.stringify(z.array(section).max(30).parse(input)));
}

/** A draft may be unfinished; a published page may not. */
export function isComplete(sections: HomeSection[]) {
  return sections.every((s) => s.type !== "banner" || s.hidden || (filled(s.title) && (!s.link || filled(s.link.label))));
}

export async function liveSections() {
  return (await getHome(db()))?.sections ?? store.home;
}

/** The saved draft, or the live page when nothing was changed yet. */
export async function homeDraft() {
  const saved = await getSetting<HomeDraft>(db(), DRAFT);
  return saved ? { ...saved.value, revision: saved.revision } : { sections: await liveSections(), origin: "", revision: 0 };
}
