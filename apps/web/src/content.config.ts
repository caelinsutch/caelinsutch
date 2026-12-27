import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const article = z.object({ title: z.string(), description: z.string() });

// Retain the calendar date for bylines, including evening releases after UTC midnight.
const blog = defineCollection({
	loader: glob({ pattern: "**/*.mdx", base: "./src/content/blog" }),
	schema: z.union([
		article
			.extend({ date: z.coerce.date(), publishedAt: z.never().optional() })
			.transform(({ title, description, date }) => ({
				title,
				description,
				date,
				publishedAt: date,
			})),
		article
			.extend({ date: z.never().optional(), publishedAt: z.string().datetime({ offset: true }) })
			.transform(({ title, description, publishedAt }) => ({
				title,
				description,
				date: new Date(publishedAt.slice(0, 10)),
				publishedAt: new Date(publishedAt),
			})),
	]),
});

export const collections = { blog };
