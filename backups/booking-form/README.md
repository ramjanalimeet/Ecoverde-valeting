# Ecoverde booking form – backup

This folder (`backups/booking-form/`) holds two versions of the quote / booking form, so you can bring either one back later.

## 1-original-quote-form
The first booking form: the long form in the pop-up and on /contact, from before the estimator.
- Saved from GitHub commit `33e5682` (main, before PR #64).
- Files:
  - `QuoteForm.tsx`
  - `QuoteModal.tsx`
  - `quote.ts`
  - `route.ts` (`/api/quote`)
  - `quote-form.css` (the "Quote form" section of globals.css)

## 2-current-estimator-popup
The Instant Price & Slot Estimator pop-up as it is now.
- Saved from GitHub commit `dece23a` (main, after PR #73).
- What it has:
  - size buttons with prices
  - grouped package list
  - slot cards
  - photo upload
  - the "Get a Free Quote · from £X" button
- Files:
  - `QuoteEstimator.tsx`
  - `QuoteModal.tsx`
  - `quote.ts`
  - `route.ts`
  - `quote-popup.css` (the whole quote section of globals.css)

These files are kept for reference only. They are not part of the build: `backups` is excluded in `tsconfig.json`.

## How to restore a version
1. Copy the `.tsx` / `.ts` files back to the same paths:
   - `src/components/`
   - `src/lib/quote.ts`
   - `src/app/api/quote/route.ts`
2. Replace the "Quote form (pop-up + /contact)" section of `src/app/globals.css` with the `.css` file.

The simplest way is to ask Claude: "restore the booking form from commit 33e5682" (or `dece23a`). Both commits stay in the GitHub history for good, so the exact code can always be brought back from there too.
