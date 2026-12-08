# Pay Of Pi – Frontend migration progress

## Completed in this update
- Rebuilt the home page in `src/app/page.tsx` using React/TSX.
- Replaced dynamic HTML injection for the home page language/country selector with React state.
- Reused the existing translations in `public/lang/*.json` for home-page labels.
- Rebuilt the fixed bottom navigation as a React component within the home page.
- Standardized all home-page image references to `/image/<filename>`.
- Updated global styles and application metadata.

## Still pending
- Images are intentionally not included; add them under `public/image/` using the filenames referenced by the home page.
- Service pages still use the temporary legacy compatibility route and have not yet been migrated to individual React pages.
- Navigation destinations and service workflows will be tested as each page is migrated.
- API, authentication, payment, and transaction logic have not been changed in this frontend-only step.

## Image filenames expected by the home page
- `payheader.jpg`
- `qrcode.png`
- `buypi.png`
- `topup.png`
- `atm.png`
- `piswap.png`
- `shopping.png`
- `electric.png`
- `water.png`
- `internet.png`
- `television.png`
- `train.png`
- `airline.png`
- `pifind.svg`

All are referenced from `/image/`.
