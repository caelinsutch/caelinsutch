# Scheduling a Substack cross-post

Run from the repository root with Bun, `cwebp` for covers and Aside signed into Caelin's Substack, @caelin_sutch on X and Caelin Sutch on LinkedIn. The browser should use English and Pacific time. No platform tokens or background processes are needed.

## Prepare

Schedule the original in Substack first. Copy the share-center URL and supply both Pacific timestamps, including the correct offset for each day. Use quarter hours for LinkedIn.

```sh
bun tools/release prepare "$SHARE_URL" \
  '2027-01-10T15:00:00-08:00' '2027-01-11T12:00:00-08:00' \
  'Describe the cover for screen readers'
```

This reads the editor and checks its displayed month, day and time. Verify the year yourself. It writes an MDX article in `apps/web/src/content/blog`, a WebP cover in `apps/web/src/assets/blog` when present, and a local `.releases/<slug>.json`. It refuses to overwrite files. The importer handles one leading image, headings, paragraphs, emphasis, links, simple lists and quotes. It omits subscription widgets. Review formatting, sources and the cover before committing. Handle unsupported embeds by hand.

## Schedule the site

The MDX collection is the site's CMS. For a timed post use a quoted `publishedAt` ISO timestamp with offset instead of the older `date` field. The local date in the timestamp is the byline date. The Worker checks the instant on each request, including the cover, homepage, sitemap and llms.txt. Public Git history **will expose the source immediately**. Only use this workflow for articles that can be public on GitHub.

Run `bun run --cwd apps/web build`, commit only the reviewed MDX and cover for the release, and land them on main ahead of time. Wait for the Ox web deployment. No scheduled push or build is needed. Run `bun tools/release site SLUG` before and after release. Before release a 404 cannot prove a deploy succeeded, so confirm the deployment in Actions too.

## Review and schedule social posts

Fill in `thread` and `followUp` in the local JSON. Write one paragraph or group of paragraphs per thread entry. Lead with the author's reason for writing and develop one argument. Give the follow-up a distinct angle. Leave numbering and the article URL out. The tool numbers the X thread, combines it for LinkedIn and appends the link once per release.

```sh
bun tools/release review SLUG
bun tools/release schedule SLUG --approved REVIEW_ID
bun tools/release verify SLUG
```

Show the exact text, times and link to the author and get approval before using the printed review ID. Changes to the article, copy or times require a fresh review. The schedule command checks the native queues for exact time conflicts, checks each composer without submitting, then submits missing items one at a time. Each network runs its own schedule once accepted. The tool never edits Substack or moves other posts.

Verification compares visible queue previews. X can truncate the text and show only the thread length. Check long or similar posts in the platform UI. If a submission is uncertain, inspect the native queue before clearing its local `.pending` marker. Keep the local plan until the release is complete. To change a release, update the site timestamp and redeploy, then edit Substack and the already scheduled posts in each native queue. There is no ongoing sync.

Run offline tests with `node --test tools/release/release.test.mjs`.
