# ArthroVault

**Arthroplasty & Arthroscopy Knowledge Vault**
*One Place. Every Joint. Every Procedure.*

ArthroVault is an offline-first Progressive Web App for orthopaedic surgeons and residents. It is a quick reference for OPD, OT, post-op care and revision work in arthroplasty and arthroscopy: topics, special tests, classifications, guidelines and landmark papers, plus personal bookmarks and notes stored only on your device.

> **Educational reference only.** ArthroVault does not replace clinical judgement, institutional protocols or the operating surgeon's instructions. Every clinical statement is linked to its source; sections without a verified source say *"Content under development — source verification pending."*

## Features

- Arthroplasty (hip, knee, shoulder) and arthroscopy (knee, shoulder, hip, ankle/elbow/wrist) topic libraries
- Each topic: overview, anatomy, clinical evaluation, investigations, classification, management, technique, implants, complications, rehabilitation, evidence
- Inline citations with page numbers, and a reference list showing what has and has not been verified
- Classifications, guidelines and papers, special tests, portals, anatomy and implant notes
- Fast offline search with orthopaedic synonyms (TKR = TKA, "stiff knee" finds arthrofibrosis, and so on)
- Bookmarks, recently viewed and notes linked to topics or sections, stored in IndexedDB on the device
- Light and dark themes, installable on Android, iOS and desktop, works fully offline after the first visit

There is no backend, no login and no patient data.

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS · React Router (hash routing) · Lucide icons · Dexie (IndexedDB) · MiniSearch · vite-plugin-pwa (Workbox)

## Getting started

Requires Node.js 20 or later.

```bash
npm install
npm run dev            # local dev server at http://localhost:5173
npm run validate-content
npm run build          # type-check and build to dist/
npm run preview        # serve the production build locally
```

The logo, app icons, welcome-screen artwork and home tile icons in `public/brand/` and `public/icons/` come from the ArthroVault brand sheet.

## Deploying to GitHub Pages

The workflow in `.github/workflows/deploy.yml` validates the content, builds the app and publishes `dist/` on every push to `main`.

One-time setup in the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The app uses relative asset paths and hash routing, so it works at `https://<user>.github.io/<repo>/` without any base-path configuration.

## Project structure

```
src/
  components/   common UI, layout, content renderers (blocks, citations, flowcharts)
  data/         all clinical content as JSON (see CONTRIBUTING.md)
    arthroplasty/  arthroscopy/  classifications/  guidelines/  papers/  library/
    catalog.json   the topic list shown in each category
    textbooks.json source textbooks and their verification status
  pages/        one folder per screen
  services/     IndexedDB (Dexie) and search (MiniSearch)
  types/        the content schema (content.ts)
public/         icons, illustrations, favicon
scripts/        icon generation and content validation
```

## Content and sources

Content is written as original summaries. Book-derived points cite the edition, chapter and page (for example *Campbell's Operative Orthopaedics, 14th ed., Ch. 3, p.211*). Points from personal course notes are labelled as personal notes. No textbook text, tables or figures are copied, and illustrations are schematic and labelled as such. No brand is endorsed.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to add or update content.

## Privacy

Bookmarks, notes, recent items and settings stay in the browser's IndexedDB on your device. Nothing is sent anywhere. **More → Settings → Clear all local app data** removes them.
