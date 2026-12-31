# Minimal Folio

[![Portfolio CI](https://github.com/DevAyesh/minimal-folio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DevAyesh/minimal-folio/actions/workflows/ci.yml)

Ayesh Madhuranga’s portfolio brings together selected projects, GitHub activity and technical writing. It includes a searchable command menu, a guided tour and light and dark themes.

Built with Next.js App Router, React, strict TypeScript and local Geist fonts. Use npm with Node 20.20.2 (tested) or a supported newer LTS.

## Local development

```sh
npm ci
npm run dev -- -p 3210 -H 127.0.0.1
```

Open http://127.0.0.1:3210. Stop any existing preview on this port first or choose another. For production, use `npm run build` followed by `npm start -- -p 3210 -H 127.0.0.1`. No credentials are required.

## Preview the homepage animations

With the development server running, open a preview on your chosen port.

| URL path | What plays |
| --- | --- |
| `/?intro=newyear` | The 2027 greeting followed by Quiet Rockets |
| `/?intro=standard` | The contribution wave and DEVAYESH lettering |
| `/?intro=off` | The homepage without either animation |

Refresh to replay the intro. Returning home through site navigation skips it. Press Escape or tap the intro to skip, and use the pause button to stop the homepage fireworks. Reduced motion disables automatic playback.

Production ignores preview parameters. The New Year sequence runs from midnight on January 1 until midnight on January 5, 2027, in Asia/Colombo. Edit the dates, timing and colors in [src/lib/intro.ts](src/lib/intro.ts).

## Editing

- Edit identity, introduction, social links, education, employment, blog entries and the optional cat flag in `src/data/profile.ts`. Keep entries newest first. Add a PDF under public and set cv to its root-relative URL.
- Edit project information in `src/data/projects.ts`. Remove the draft flag after verification. Edit the homepage technology shortlist and the full category list in `src/data/stack.ts`. The stack reflects the GitHub profile toolbox and recurring dependencies. Update `src/data/medium.ts` for new Medium stories. Articles link directly to the original posts. Use ISO dates (YYYY-MM-DD). Put screenshots in public and supply descriptive alt text.
- The shared section route renders history, education, articles, certifications, recommendations, contact, projects and technology lists. Empty sections have no navigation, sitemap or homepage entry and carry a noindex directive. Unknown slugs render the custom 404.
- GitHub data is fetched server-side on a six-hour revalidation interval. The public profile API provides the repo count. The public contribution calendar supplies dates, intensities and annual total. If GitHub changes its markup, check parseActivity. Failure hides missing metrics and keeps the profile link available.
- Ctrl/Cmd/Alt + K opens search. Option/Alt + J starts the typing test. Accuracy uses the current text including edits. WPM uses five correct characters per word. The tour can be replayed from navigation.

## Validation

GitHub Actions runs lint, type checks, unit tests, a production build and browser tests on pushes and pull requests. To run the same checks locally, use the following commands.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install firefox webkit
npm run e2e
```

If port 3210 is reserved, select a free port for the production test server. For example, in PowerShell run `$env:PLAYWRIGHT_PORT = "4330"` before `npm run e2e`. Use a different port from the development server so Playwright tests the production build.

Run build and typecheck sequentially because both manage .next/types. Browser tests use installed Google Chrome and Playwright Firefox and WebKit. Install required platform libraries for those engines. WEBKIT_PATH can point to a local executable. Tests start a production server on port 3210 if needed. With that server running, use `node tests/capture.cjs` and `node tests/states.cjs` for portfolio captures. The --reference option on capture.cjs visits the external reference. Private captures live under .qa and must stay outside public and version control.

## Vercel

Import this repository in Vercel with this folder as the root and the Next.js preset. Keep npm and the default output directory. Set NEXT_PUBLIC_SITE_URL to the full HTTPS origin before a production build. Without it the app uses VERCEL_PROJECT_PRODUCTION_URL if available. Without either, canonical URLs are omitted and the sitemap is empty. Add the custom domain in project settings, follow the DNS instructions and rebuild after changing the origin. Check /sitemap.xml, /robots.txt, /opengraph-image and a project URL in the preview before promoting it.

## Sources

The Popcorn icon and port details come from the [Linux branch](https://github.com/DevAyesh/Popcorn/tree/feature/linux-support) of the dizzpy/Popcorn fork. [AppStruct](https://github.com/DevAyesh/App-Struct) and [NeuroScope](https://github.com/DevAyesh/neuroscope) use screenshots of their public demos. [ReviewPilot](https://github.com/DevAyesh/reviewpilot) uses its documented mock dashboard. Geist is distributed under the SIL Open Font License. Lucide supplies outline icons. See CONTENT_REQUIRED.md and docs/qa-report.md before publication.
