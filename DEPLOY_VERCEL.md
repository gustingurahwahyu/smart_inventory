# Deploy to Vercel — Smart Inventory

This guide shows how to deploy the project to Vercel and provides a GitHub Actions workflow template if you want CI/CD.

## Prerequisites
- Git installed and your repo committed.
- A GitHub repository (you provided: https://github.com/gustingurahwahyu/smart_inventory.git)
- Vercel account (https://vercel.com)
- Optional: Vercel CLI (`npm i -g vercel`)

## 1 — Push your local project to GitHub
Run these commands in your project root:

```bash
# initialize git if not already
git init
git add .
git commit -m "Initial commit — Next.js + Supabase migration"
# add remote (replace if remote already exists)
git remote add origin https://github.com/gustingurahwahyu/smart_inventory.git
# push to main (or master) branch
git branch -M main
git push -u origin main
```

If you already pushed, skip the above.

## 2 — Create a Vercel project (GUI)
1. Go to https://vercel.com and login
2. Click "New Project" → "Import Git Repository"
3. Select the repository `gustingurahwahyu/smart_inventory`
4. Keep the default settings (Framework Preset: Next.js)
5. In **Environment Variables** add these keys (see Step 3)
6. Click "Deploy"

Vercel will automatically build and deploy the Next.js app.

## 3 — Required Environment Variables (on Vercel)
Add the following in Vercel > Project > Settings > Environment Variables

- `NEXT_PUBLIC_SUPABASE_URL` = https://<your-project>.supabase.co
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = <your-anon-key>
- `RFID_SECRET_KEY` = <your-rfid-secret-key> (or NEXT_PUBLIC_RFID_SECRET_KEY if used client-side)
- `NEXT_PUBLIC_API_URL` = https://<your-vercel-domain> (optional)

Make sure to add them for `Production` and `Preview` (and `Development` if you use Vercel dev)

## 4 — (Optional) Deploy with Vercel CLI
```bash
# login
vercel login
# link project
vercel link
# deploy (production)
vercel --prod
```

## 5 — (Optional) Configure GitHub Actions for automatic deploy
You can use the workflow template in `.github/workflows/vercel-deploy.yml` (already included).

### Required GitHub Secrets
- `VERCEL_TOKEN` — Create at https://vercel.com/account/tokens
- `VERCEL_ORG_ID` — Find in Vercel project settings > General
- `VERCEL_PROJECT_ID` — Find in Vercel project settings > General

See `.github/workflows/vercel-deploy.yml` for details.

## 6 — Troubleshooting
- Build fails: check `next.config.js` and environment variables
- Supabase errors: ensure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct
- API URL: ensure API endpoints use relative paths or `NEXT_PUBLIC_API_URL` is set correctly

---
If you want, I can create a GitHub Action workflow and a `vercel.json` file in the repo now. If you want me to trigger the deploy via Vercel API, I will need a Vercel token and project/org IDs (you can paste them or set them in GitHub secrets).
