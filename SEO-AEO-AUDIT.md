# Search and answer engine audit of caelinsutch.com

December 22, 2026 · Production HTTP responses, initial HTML, rendered homepage in Aside, Astro source and a public search spot check.

The strongest opportunity is to make this the primary source for **what Caelin built and what he thinks**. The homepage is already an effective directory. Keep its design. Put specific evidence where people land after following a link.

## What works

All 20 pages reached from the homepage within the portfolio (home, 14 essays, five interactive scenes) returned 200 at their final URLs with distinct titles. All 14 local essays are present as ordinary links in the initial HTML, including nine behind “See more writing.” The introduction, employer, work descriptions and social links are also available before JavaScript. Essays have article markup and machine-readable dates. Missing paths tested at the root, under /blog and under /experiments returned 404 with noindex. Keep those behaviors.

## 1. Consolidate URLs first

| Production GET                                            | Observed                        | Target                                       |
| --------------------------------------------------------- | ------------------------------- | -------------------------------------------- |
| http://caelinsutch.com/ and HTTP /blog/perfection         | 200                             | Permanent redirect to HTTPS                  |
| https://www.caelinsutch.com/ and www /experiments/relief/ | 200                             | Permanent redirect to apex                   |
| https://www.caelinsutch.com/blog/perfection               | 301 to apex                     | Keep                                         |
| /blog/perfection and /blog/perfection/                    | Both 200                        | Keep slashless essay URL, redirect the other |
| All five homepage scene links                             | 307 to trailing slash, then 200 | Link directly to slash-ending URLs           |
| /sitemap.xml and /sitemap-index.xml                       | Both 404                        | Publish one sitemap                          |

None of the 20 final pages declares a canonical. The existing og:url on the homepage and essays is social metadata. The www rule in `apps/web/src/middleware.ts` works on the sampled dynamic essay but misses the sampled prerendered pages. Enforce scheme and host before static asset delivery at Cloudflare. Preserve paths and query strings. Keep existing redirects for /about and /blog. Align gallery links, canonical tags, social URLs and sitemap entries with final destinations. Use absolute clean URLs without tracking parameters. See [Google’s canonicalization guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

Generate the sitemap from the blog collection and experiment catalog, including Finger People separately from the four WebGL scenes. Exclude downloads, external games, aliases and errors. Advertise it in the **served** robots.txt and submit in Search Console. With all pages already linked, this is mainly useful for monitoring and future additions.

## 2. Give the work a citable source

**Who is Caelin Sutch?** The homepage answers where he works. His role appears in metadata and [A New Chapter](https://caelinsutch.com/blog/a-new-chapter). Bring them together in the visible intro. Suggested title and copy follow.

> Caelin Sutch — Engineer and Product Designer
>
> I’m an engineer and product designer building software at the National Design Studio in Washington, DC.

**What did Caelin do on America.gov?** The six work entries explain the products and link away. None specifies his individual contribution. Start with America.gov and TrumpRx. Add a short, approved account of his role, one design or engineering decision, and a verifiable result. Use a stable project URL if there is enough material. Keep the outbound product link. Avoid implying sole authorship or inventing metrics.

**What makes an AI assistant useful?** [The Perfect AI Assistant](https://caelinsutch.com/blog/the-perfect-ai-assistant) already opens with a clear thesis. All 14 essays inherit “Caelin Sutch — engineer and product designer.” Add a summary field to the collection, pass it through `src/pages/blog/[slug].astro` to `src/layouts/Layout.astro` for search and social descriptions, and add a linked byline next to the date in `BlogPost.tsx`. Example for this essay:

> Caelin Sutch argues that useful AI assistants should respond to events in the background and know when to interrupt. Poke shows where that approach works and where it falls short.

Essays link back to Writing but have no relative links to other essays. Add contextual links where ideas overlap. Proofread [End-User Programming with LLMs](https://caelinsutch.com/blog/end-user-programming), whose opening sentence is missing a verb. Keep the existing slugs even when titles differ.

**What is Gilded Relief?** In the initial HTML, the main prose on [Gilded Relief](https://caelinsutch.com/experiments/relief/) describes a renderer failure. Four WebGL descriptions merely repeat the title and author. Follow [Finger People](https://caelinsutch.com/experiments/finger-people/) by explaining what the user sees and how to interact. Store a short caption in `src/experiments/catalog.ts`, render it in an accessible scene info panel and reuse it for metadata. Keep the recording available without WebGL. Reserve failure language for actual errors. Share one heading between fallback and active states. Use existing scene posters for social previews.

## 3. Clarify attribution and verify access

No JSON-LD appeared on the 20 pages. After improving visible attribution, give the homepage Person a stable ID such as `https://caelinsutch.com/#person` and use the existing LinkedIn and X links as sameAs. Reference that ID from BlogPosting.author with the visible name, profile URL, headline and publication date. Validate against visible facts. [Google’s article documentation](https://developers.google.com/search/docs/appearance/structured-data/article) covers supported properties.

A public search for Caelin and National Design Studio surfaced [LinkedIn](https://www.linkedin.com/in/caelinsutch) and [the Substack edition of A New Chapter](https://caelinsutch.substack.com/p/a-new-chapter). Check which edition should be cited. If the portfolio is primary, point profile links and newsletter excerpts there. Compare versions before treating them as duplicates. This small search sample cannot establish ranking or index coverage.

[Cloudflare’s live robots.txt](https://caelinsutch.com/robots.txt) allows general crawling, blocks GPTBot, ClaudeBot and Google-Extended, and has no explicit OAI-SearchBot block. Preserve the training preference. [OpenAI documents separate search and training controls](https://developers.openai.com/api/docs/bots). Check verified crawler requests in Cloudflare for challenges or denials. Robots rules alone cannot prove successful access. Prioritize accessible HTML over speculative AI files or FAQ markup. See [Google’s guidance for AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

## How to verify the changes

- Re-crawl the 20 destinations. Expect 20 unique self-canonicals, unique descriptions, direct 200 internal page links and a matching sitemap. Test HTTP, www, slash variants and unknown paths again.
- Inspect the homepage, one essay and one scene in Search Console. Compare declared and selected canonicals. Record indexed URLs and branded versus topic query impressions and clicks before release and after 28 days.
- Monthly, test the four questions above in search-enabled assistants. Record date, product, cited URL and whether each answer accurately describes Caelin’s contribution. Track referral visits separately from citations.

This audit measures public discoverability and content readiness. Search Console, analytics, verified bot logs, field Core Web Vitals and actual assistant citation rates were not measured.
