# Parker Premier League — Season 9 (PPL 09)

> **“Ramse Parkar... Jitse Parkar...”** (`રમશે પારકર... જીતશે પારકર...`)  
> Official Day–Night Cricket Portal · Eve's Garden, Ahmedabad · Supporting **Shree Jalaram Gaushala, Bhabhar**

## Production Architecture
- **Frontend:** React 18 + TypeScript 5 + Vite 6 (automatic vendor/chart/map code-splitting) + Compiled Tailwind CSS v3
- **Bilingual (EN / ગુજરાતી):** Full real-time language toggle across all views, forms, tables, and modals
- **PWA Ready:** `manifest.webmanifest` + Service Worker (`public/sw.js`) for "Add to Home Screen" mobile app install
- **Real-Time Backend & Security:** Supabase PostgreSQL (`supabase/schema.sql`) with Row-Level Security (RLS), Phone OTP / Email Auth + Guest Mode, and Server-Enforced Committee Admin RBAC (with automatic Zero-Config Demo fallback when `.env` is unset)
- **CI/CD Hosting:** Automated GitHub Actions workflow (`.github/workflows/deploy.yml`) for instant GitHub Pages deployment

## Quick Deploy to GitHub Pages (2 Minutes)
1. Sign in to GitHub CLI once:
   ```bash
   gh auth login
   ```
2. Push this repository and enable GitHub Pages:
   ```bash
   git init && git add . && git commit -m "Initial PPL 09 production release"
   gh repo create ppl9 --public --source=. --push
   ```
3. In GitHub → **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. Your live site will publish automatically at `https://<your-username>.github.io/ppl9/`.

## Instant Local Preview (Zero Setup)
Open `preview.html` directly in Google Chrome to preview the full site immediately without installing Node.js.
