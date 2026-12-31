import { defineCollection, z } from "astro:content"
import { glob } from "astro/loaders"

const works = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/works" }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(""),
    eyecatch: z.string(),
    // 一覧のカード用の画像。省略すると eyecatch を使う
    thumbnail: z.string().optional(),
    // 切り抜くときに残したい位置（CSS の object-position）
    focus: z.string().optional(),
    type: z.enum(["web", "mobile", "video"]).default("video"),
    category: z.string().nullable().default(null),
    year: z.number(),
    soft: z.array(z.string()).default([]),
    backgroundMovie: z.string().optional(),
    // backgroundMovie（AV1 の WebM）を再生できない端末向けの H.264 の MP4
    backgroundMovieMp4: z.string().optional(),
    youtube: z.string().optional(),
  }),
})

export const collections = { works }
