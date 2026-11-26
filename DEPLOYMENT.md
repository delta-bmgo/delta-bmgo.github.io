# Delta BG — live on GitHub Pages

**The site is deployed and live:**

```
https://delta-bmgo.github.io/
```

Repo: <https://github.com/delta-bmgo/delta-bmgo.github.io>

The site is a **static export**: `bun run build` produces a plain `out/`
folder — HTML, CSS, fonts, and every media file — that needs no server.
It is hosted on **GitHub Pages**, which is free, public, and includes
HTTPS and a custom-domain option. Every file (all videos, APKs and
archives) is served from GitHub itself.

The workflow at `.github/workflows/deploy.yml` builds and publishes the
site automatically on every push to `main`. Nothing else to do.

Limits (free tier, current site at ~460 MB):

- Site size: up to 1 GB — we are at about half of that
- Bandwidth: 100 GB / month (soft limit)
- Any single file: under 100 MB — the largest here is 98.6 MB
- Builds: 10 per hour (only pushed changes build)

---

## Publishing changes

Anything pushed to `main` rebuilds and republishes automatically in
2–3 minutes:

```bash
git add .
git commit -m "update"
git push
```

Watch the run under the repo's **Actions** tab. The build step only
pushes changed files, so CI runs stay quick.

---

## About the `delta.github.io` / `deltabg.github.io` names

Those exact URLs are **not available to this account**. A URL like
`delta.github.io` is the *user site* of the GitHub account literally
named `delta` — it can only be created by that account. Naming a repo
`delta.github.io` under this account would not claim that URL; it would
be served at `.../delta.github.io/` as a subpath instead.

That is why this deployment uses the account's proper user-site name,
`<username>.github.io`, which is served from the domain root:

```
https://delta-bmgo.github.io/
```

There are two ways to get a `deltabg…` address:

1. **Rename the GitHub account** to `deltabg` (free), then rename this
   repo to `deltabg.github.io`. The site becomes
   `https://deltabg.github.io/` at no cost — but any previously shared
   link to `delta-bmgo.github.io` stops working.
2. **Connect a custom domain** such as `deltabg.com` — see below. The
   URL is fully yours and survives future account/repo renames, which
   makes this the sturdier option. Hosting stays free; only the domain
   itself is a purchase from a registrar.

---

## Connecting a custom domain

Buy/own a domain (any registrar works: Nic.ir, GoDaddy, Namecheap,
Cloudflare, …), then:

1. In your domain's DNS panel, add **one** of these records:

   - Root domain (`yourdomain.com`) — four `A` records:

     ```
     @   A     185.199.108.153
     @   A     185.199.109.153
     @   A     185.199.110.153
     @   A     185.199.111.153
     ```

     …plus, if you want `www` too: `www  CNAME  delta-bmgo.github.io`

   - Or a subdomain (`site.yourdomain.com`):

     ```
     site   CNAME   delta-bmgo.github.io
     ```

2. In the repo: **Settings → Pages → Custom domain** — type your
   domain and **Save**. Wait for the DNS check to pass (minutes).

3. Tick **Enforce HTTPS** (the certificate takes a few minutes to
   issue; the button works once it's ready).

4. Add a file `public/CNAME` containing just your domain name, then
   commit and push. This keeps the domain pinned across deploys.

That's it — the site is then served from your domain, HTTPS included
and renewed automatically.

> Note: because the repo is named `<owner>.github.io`, the build uses
> **no** base path and all asset URLs are absolute from `/`. That works
> unchanged both on `github.io` and on a custom root domain. (If the
> repo is ever renamed to something else, the workflow automatically
> adds the subpath prefix instead — see the "Compute hosting base path"
> step in `deploy.yml`.)
