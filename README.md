# Mushroom Mob

A static rebuild of [mushroommob.org](https://mushroommob.org): the journal, the offerings, the reading list, and the about page, plus four articles that were written but not on the Gamma site yet.

The site is [Astro](https://astro.build). It builds to plain files in `dist/` and can be hosted for free on Cloudflare Pages. Editing happens in a form at `/admin` ([Sveltia CMS](https://github.com/sveltia/sveltia-cms)), which commits changes to GitHub.

## Edit a page

After the GitHub sign-in below is in place, open `https://mushroommob.org/admin`.

- **Journal articles** are one file each in `src/content/articles/`. The file name is the URL: `src/content/articles/your-title.md` is `/journal/your-title`.
- **Reading list** entries are in `src/content/reading/`.
- **Home, About, Offerings, and the reading-list introduction** are in `src/content/pages/`.
- Upload a photo in the editor and it is stored in `public/images/uploads/`.
- **Order** controls the journal. A lower number appears first.
- **Description** is the card text, the search snippet, and the RSS blurb.
- **Hero image** is the picture at the top of the article and the picture shared to social sites. It is not the logo.
- **Vertical image for Pinterest** is optional. If you leave it blank, the RSS feed uses the hero. Pinterest prefers a tall 2:3 photo when you have one.

Keep affiliate links exactly as they are, including `tag=mushroommob-20`, `realmushrooms.com/GREGORY61469`, `?snowball=GREGORY61469`, `freshcap.com/?rfsn=7274382.d333bd`, and `soulcybin.org/mage`. Do not use the old Amazon tag `mushroommob0c-20`.

Saving in the editor commits to the `main` branch. Cloudflare Pages rebuilds the site from that commit.

## Newsletter form

No email service is fully connected yet. The signup box on every page is one form, configured in `src/site.ts`:

```ts
export const newsletter = {
  action: "https://mushroom-mob.kit.com/8a7e041e90",
  method: "get",
  emailField: "email_address",
};
```

`action` is where the form is sent. Right now that is the Kit page the Gamma site already used for Subscribe, and `method` is `get`, so the button opens that page. The address typed into the box is not stored anywhere on this site.

When you pick a provider, change those three lines and redeploy:

| Provider | `action` | `method` | `emailField` |
| --- | --- | --- | --- |
| Kit (ConvertKit) embedded form | `https://app.kit.com/forms/YOUR_FORM_ID/subscriptions` | `post` | `email_address` |
| Buttondown | the form action from the embed snippet | `post` | `email` |
| Mailchimp | the form action from the embed snippet | `post` | `EMAIL` |

## Local development

```bash
npm install
npm run dev
```

The site is at `http://127.0.0.1:4321`. The editor is at `http://127.0.0.1:4321/admin`. On your own computer it can talk to a local git server (`npx decap-server`) because `local_backend` is on in `public/admin/config.yml`. That local mode does not run on Cloudflare.

```bash
npm run build
npm run preview
npm run check
```

`npm run check` confirms the RSS feed, the old-address redirects, the sitemap, and the affiliate links.

## Put the site on your GitHub

This copy may still be the private draft repository it was built in. Cloudflare Pages deploys from GitHub.

1. Create an empty repository on your GitHub account, for example `mushroom-mob`. Do not add a README there, so the first push is clean.
2. In this project folder:

```bash
git remote add github git@github.com:YOUR_GITHUB_USER/mushroom-mob.git
git push -u github main
```

If GitHub asks you to sign in, use your own account. The GitHub user who will use `/admin` needs permission to commit to that repository.

## Deploy on Cloudflare Pages

1. In the Cloudflare dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Choose the GitHub repository from the step above.
3. Build settings:
   - **Framework preset:** Astro, or None
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node.js version:** 20 or 22 (the project needs Node 18.20 or newer)
4. Save and deploy. The first URL looks like `https://mushroom-mob.pages.dev`.
5. Open that URL and read the home page, one article, the offerings, and the reading list before you point the real domain at it.

Do not change DNS until that preview looks right.

## Custom domain at Porkbun

DNS for `mushroommob.org` stays at Porkbun. This repository does not change it.

1. In the Cloudflare Pages project, open **Custom domains** → **Set up a custom domain**.
2. Add `mushroommob.org`, then `www.mushroommob.org`.
3. Cloudflare shows the records it wants. At Porkbun, open the domain → **DNS**.
4. Add what Cloudflare asked for. Typical records:
   - `www` as a **CNAME** to `YOUR-PROJECT.pages.dev`
   - the root domain (`@`) as an **ALIAS** (Porkbun's name for a CNAME at the root) to `YOUR-PROJECT.pages.dev`, or the **A** and **AAAA** addresses Cloudflare lists if it asks for those instead
5. Leave the records that currently point at Gamma in place until the Cloudflare domain status says **Active** and you have opened `https://mushroommob.org` on the new site. Then remove the old Gamma records so they do not fight the new ones.
6. Cloudflare provisions the certificate. You do not buy a separate SSL certificate.

Old article addresses redirect to the new ones. A Pinterest pin that used `/lions-mane-and-ngf-proven-in-humans-or-only-in-mice-4` still lands on the ergothioneine article. The redirects live in `public/_redirects` and are copied into the build.

## Turn on the editor

Sveltia needs a tiny login service so the browser can talk to GitHub without putting a secret in the website. The service is [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth), a free Cloudflare Worker.

1. On GitHub, open **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - **Application name:** Mushroom Mob editor
   - **Homepage URL:** `https://mushroommob.org`
   - **Authorization callback URL:** `https://mushroommob-cms-auth.YOUR_SUBDOMAIN.workers.dev/callback` (you will know the workers.dev hostname after the next step; you can create the app after the worker exists, or edit the callback URL once you have it)
2. Create a client secret and copy the client ID and the secret. Keep the secret out of this repository and out of chat.
3. Deploy the worker (Cloudflare's free plan is enough):

```bash
git clone https://github.com/sveltia/sveltia-cms-auth.git
cd sveltia-cms-auth
npx wrangler login
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler deploy
```

4. Edit `public/admin/config.yml`:
   - `repo:` your GitHub user and repository, such as `yourname/mushroom-mob`
   - `base_url:` the worker origin, with no slash at the end, such as `https://sveltia-cms-auth.yourname.workers.dev`
5. Commit that file and push. Pages rebuilds.
6. Open `https://mushroommob.org/admin` and sign in with GitHub.

Until `repo` and `base_url` are real, `/admin` loads the editor but cannot save.

## RSS and Pinterest

`/rss.xml` is an RSS 2.0 feed with one `<item>` per article. Each item has a title, link, description, and exactly one image in `<media:content>`. When an article has a vertical 2:3 photo, that photo is the one in the feed. Otherwise the feed uses the hero.

The feed address to give Pinterest is `https://mushroommob.org/rss.xml`. Every page also has `<link rel="alternate" type="application/rss+xml" href="/rss.xml">`.

A sitemap is at `https://mushroommob.org/sitemap.xml`.

## What is not published

Drafts that were not on the live site stay out of this build: the gift guide, the welcome emails, the label checklist, the grow-kit draft, and the kitchen-recipe draft. The live grow-kit guide and the live oyster recipe are included, from the pages that were already public. The four new articles (psilocybin and learning, shiitake soup, death cap season, and Entangled Life) are included because they were meant to go up with this rebuild.
