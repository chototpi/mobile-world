# Pay Of Pi – Frontend migration progress

## Step 4: Shared header consistency

- Added `src/components/site-header.tsx` as the single reusable Pay Of Pi header.
- The shared header contains the same `payheader.jpg` banner and language/country selector used on the home page.
- Applied the shared header to the Assets, Chat, and My Account pages.
- The home page now uses the same shared component instead of maintaining a separate header implementation.
- Language and country preferences continue to use the existing `lang` and `country` localStorage keys. The home page service labels update immediately when the language is changed.
- Pi Find intentionally keeps its dedicated dark Pi Find top bar and does not render the shared Pay Of Pi header.
- Future native Next.js pages should import and render `SiteHeader` unless they are explicitly designed as a standalone experience like Pi Find.
- All banner references follow the agreed `/image/payheader.jpg` convention. The image itself remains user-supplied and is not bundled.

## Verification notes

- Source-level edits completed.
- A production `next build` has not been confirmed in this environment; run `npm install` and `npm run build` locally before deployment.


## Step 5 – Header full-width correction
- Removed the 1100px max-width constraint from the shared Pay Of Pi header.
- On inner pages, the header now offsets the app-page 16px gutters so the banner reaches both viewport edges.
- Restored the original HTML image behavior: width 100%, height auto, no forced minimum height or cover-cropping.
- Header language/country button and modal behavior are unchanged.
