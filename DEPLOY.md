# Deploy this project to GitHub Pages (Beginner Guide)

This guide explains **every step** to publish this portfolio website on **GitHub Pages**.

---

## 1) What this project is

- Project type: **TanStack Start + React + Vite** website
- Main pages:
  - `/` (home page)
  - `/operation` (Operation: Deep Signal game page)
  - `/studio` (owner tool page)
- Build command: `npm run build`
- Output folder for GitHub Pages: `.output/public`

This repo is already prepared for GitHub Pages:
- `vite.config.ts` is configured for static prerender + GitHub Pages
- GitHub Actions workflow is included: `.github/workflows/deploy.yml`

---

## 2) What you need before starting

### A. Install these on your computer
1. **Node.js (LTS)** - version 20 or 22 recommended  
   Download: https://nodejs.org/
2. **Git**  
   Download: https://git-scm.com/downloads
3. A **GitHub account**  
   Sign up: https://github.com/

### B. Check installation (open Terminal / PowerShell)
Run these commands:

```bash
node -v
npm -v
git --version
```

You should see version numbers (example: `v22.x.x`, `10.x.x`, `git version ...`).

---

## 3) Put this project on GitHub (if not uploaded yet)

> If your project is already on GitHub, skip to **Section 4**.

### Step 3.1 — Create a new repository on GitHub
1. Go to https://github.com/new
2. **Repository name**: choose any name (example: `vishal-portfolio`)
3. Keep it **Public** (easiest for beginners)
4. **Do NOT** check "Add a README" (this project already has files)
5. Click **Create repository**

### Step 3.2 — Open terminal in your project folder
In Windows:
- Open the project folder
- Right click inside folder -> **Open in Terminal** (or PowerShell)

Make sure you are in this folder (the one that contains `package.json`).

### Step 3.3 — Run these commands one by one

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO-NAME>.git
git push -u origin main
```

Replace:
- `<YOUR-USERNAME>` with your GitHub username
- `<YOUR-REPO-NAME>` with your repository name

Example:
```bash
git remote add origin https://github.com/vishal123/vishal-portfolio.git
```

If GitHub asks you to login, sign in in the browser window.

---

## 4) Enable GitHub Pages (IMPORTANT)

This is the most common place people get stuck.

1. Open your repository on GitHub
2. Click **Settings** (top menu of the repo)
3. In the left sidebar, click **Pages**
4. Under **Build and deployment**:
   - **Source**: select **GitHub Actions**
5. Save (if needed)

> Do **NOT** choose "Deploy from a branch" for this project.  
> This project uses the included GitHub Actions workflow (`deploy.yml`).

---

## 5) Deploy (automatic)

Deployment happens automatically when you push to the `main` branch.

### Option A — You already pushed to `main`
- Go to your repo -> **Actions** tab
- You should see a workflow named **"Deploy to GitHub Pages"**
- Wait until it turns green ✅

### Option B — Run it manually
1. Go to **Actions** tab
2. Click **Deploy to GitHub Pages** (left side)
3. Click **Run workflow** button
4. Select `main` branch
5. Click green **Run workflow**

---

## 6) Open your live website

After the workflow finishes successfully:

1. Go to **Settings -> Pages**
2. You will see your website URL, like:

   `https://<YOUR-USERNAME>.github.io/<YOUR-REPO-NAME>/`

3. Click the link to open your site 🎉

You can also find the URL in the **Actions** run -> **deploy** job output.

---

## 7) How the deployment works (simple explanation)

The file `.github/workflows/deploy.yml` tells GitHub what to do:

1. Download your code
2. Install Node.js
3. Run `npm ci` (installs dependencies)
4. Run `npm run build` (builds the website)
5. Upload the `.output/public` folder
6. Publish it to GitHub Pages

You do **not** need to upload the `node_modules` folder.
You do **not** need to upload the build output manually.

---

## 8) Very important: Base path (repo name)

GitHub Pages project sites are served from a sub-path:

`https://username.github.io/repo-name/`

So the app must know the repo name. This project handles it automatically.

### How it's handled
- `vite.config.ts` reads `BASE_PATH`
- `.github/workflows/deploy.yml` sets `BASE_PATH` automatically:
  - normal repo -> `"/<repo-name>/"`
  - `<username>.github.io` repo -> `"/"`

### If your site loads but CSS/images/links are broken
Check `BASE_PATH`.

For a repo named `vishal-portfolio`, the base path should be:

```text
/vishal-portfolio/
```

(Notice the `/` at the start and end.)

You can fix it by editing this line in `.github/workflows/deploy.yml`:

```yaml
BASE_PATH: /<YOUR-REPO-NAME>/
```

Example:
```yaml
BASE_PATH: /vishal-portfolio/
```

---

## 9) Update your website later (after changes)

Whenever you change code:

```bash
git add .
git commit -m "Update website"
git push
```

After push, GitHub Actions will deploy the latest version automatically.

---

## 10) Run the project locally (on your own computer)

### Install dependencies
```bash
npm install
```

### Start development server
```bash
npm run dev
```

Then open the URL shown in terminal (usually `http://localhost:3000`).

### Create production build locally
```bash
npm run build
```

### Preview production build locally
```bash
npm run preview
```

---

## 11) Common errors and fixes

### Error: "npm: command not found"
- Node.js is not installed (or terminal was not restarted).
- Install Node.js LTS and reopen terminal.

### Error: Git push asks for password/auth fails
- GitHub no longer accepts normal account password for git push in many cases.
- Use GitHub sign-in prompt, or use a Personal Access Token (PAT).
- Easiest for beginners: use **GitHub Desktop**.

### Actions workflow failed
1. Open **Actions** tab
2. Click the failed run
3. Click the red failed step
4. Read the error message

Common causes:
- Wrong Node version (this project uses Node 22 in workflow)
- Dependency install error
- Build error in code

### Workflow ran, but site shows 404
- Check **Settings -> Pages -> Source** is **GitHub Actions**
- Wait 1-2 minutes and refresh
- Make sure the deploy job completed successfully
- Check the Pages URL is correct

### Site opens but page refresh gives 404
This can happen on some static hosts for client-side routes.  
This project is configured to **prerender** pages (`/`, `/operation`, `/studio`) into static HTML files, which helps avoid this problem on GitHub Pages.

### Images/CSS not loading on GitHub Pages
- Usually a **BASE_PATH** issue.
- Confirm the repo name and base path (see Section 8).

### My default branch is `master`, not `main`
The workflow is set to run on `main`. You have 2 options:

**Option 1 (recommended):** rename branch to `main`
```bash
git branch -M main
git push -u origin main
```

**Option 2:** change workflow file `.github/workflows/deploy.yml`:
```yaml
on:
  push:
    branches:
      - master
```

---

## 12) Files added/used for deployment

- `.github/workflows/deploy.yml` -> GitHub Actions deploy workflow (YAML file)
- `vite.config.ts` -> build config (base path + prerender + GitHub Pages preset)
- `DEPLOY.md` -> this guide

---

## 13) Quick checklist (final)

- [ ] Code pushed to GitHub
- [ ] Repo opened on GitHub
- [ ] **Settings -> Pages -> Source = GitHub Actions**
- [ ] Workflow "Deploy to GitHub Pages" is green ✅
- [ ] Site URL opens correctly

If all 5 are done, your deployment is complete.
