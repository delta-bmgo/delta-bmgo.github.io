# Putting the archive online — GitHub Pages

The site is a **static export**: `bun run build` produces a plain
`out/` folder — HTML, CSS, fonts, and every media file — that needs
no server. This repo hosts on **GitHub Pages**, which gives free
hosting, free HTTPS, unlimited public repos, and a custom domain,
with every file (including all videos, APKs and archives) served
from GitHub itself.

The workflow at `.github/workflows/deploy.yml` builds and publishes
the site automatically on every push to `main`. Nothing else to do
after the one-time setup below.

Limits (free tier, current site at ~0.5 GB):

- Site size: up to 1 GB — we are at about half of that
- Bandwidth: 100 GB / month (soft limit)
- Any single file: under 100 MB — the largest here is 98.6 MB
- Builds: 10 per hour (only pushed changes build)

---

## One-time setup (about 10 minutes)

### 1. Get the project onto your machine

Download `delta-bg-deploy.zip` from the workspace file panel and
extract it anywhere. It contains the full, deploy-ready project —
source, `public/` with all media, the workflow, and this file.
(You can also re-download a fresh copy any time you edit the site
here in the workspace and want to publish the new version.)

### 2. Create the repository

On <https://github.com/new> create a **public** repository and —
important — name it exactly:

```
<your-username>.github.io
```

(for example, if your username is `deltabg`, the repo is
`deltabg.github.io`). This special name makes GitHub serve the site
from the domain root (`https://<your-username>.github.io/`), so every
asset path in the built site works both before and after you connect
your own domain. No other configuration is needed.

*(If you must use a different repo name, the workflow still works —
the site will live at `https://<your-username>.github.io/<repo-name>/`
until you connect a custom domain, and the build automatically
prefixes asset paths accordingly. The custom-domain flow below is
identical either way.)*

### 3. Push it up

In the extracted folder (Git Bash on Windows, or Terminal):

```bash
git init -b main
git add .
git commit -m "Delta BG — paper portfolio"
git remote add origin https://github.com/<your-username>/<your-username>.github.io.git
git push -u origin main
```

The first push is large (~470 MB of media) — let it finish.
When GitHub asks you to sign in, it no longer accepts account
passwords: use a **Personal Access Token** (GitHub → Settings →
Developer settings → Personal access tokens → *Generate new token*
with the `repo` scope) as the password, or push through
[GitHub Desktop](https://desktop.github.com) instead.

### 4. Turn on Pages

In the repo: **Settings → Pages** → under *Build and deployment*,
set **Source: GitHub Actions**.

### 5. Open the site

Repo → **Actions** tab → wait for “Deploy to GitHub Pages” to turn
green (2–3 minutes), then open:

```
https://<your-username>.github.io
```

---

## Connecting your custom domain

Do this once your domain is in your hands (any registrar works:
Nic.ir, GoDaddy, Namecheap, Cloudflare-registrar, …).

1. In your domain's DNS panel, add **one** of these records:

   - Root domain (`yourdomain.com`) — four `A` records:

     ```
     @   A     185.199.108.153
     @   A     185.199.109.153
     @   A     185.199.110.153
     @   A     185.199.111.153
     ```

     …plus, if you want `www` too: `www  CNAME  <your-username>.github.io`

   - Or a subdomain (`site.yourdomain.com`):

     ```
     site   CNAME   <your-username>.github.io
     ```

2. In the repo: **Settings → Pages → Custom domain** — type your
   domain and **Save**. Wait for the DNS check to pass (minutes).

3. Tick **Enforce HTTPS** (the certificate takes a few minutes to
   issue; the button works once it's ready).

That's it — the site is now served from your domain, HTTPS included
and renewed automatically.

---

## Publishing changes later

Anything you push to `main` rebuilds and republishes automatically
in 2–3 minutes. The simplest loop when editing in the workspace:
download a fresh `delta-bg-deploy.zip`, extract it over your local
copy, then:

```bash
git add .
git commit -m "update"
git push
```
