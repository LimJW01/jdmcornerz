# Going live on your own domain

Today JDM Cornerz runs on `http://localhost:5173`, which only works on this computer. This guide
puts it on the internet at your own address (in the examples, `jdmcornerz.com`; use the domain you
buy).

Almost everything is done by **one button** in GitHub, called **Go live**. You set it up once
(Part 2, about 15 minutes), press it (Part 3), and add two DNS records where you bought the domain
(Part 4), the one step no button can do for you.

| Who | What | Part |
|---|---|---|
| You, once | Make a Vercel account, copy 4 keys into GitHub | 2 |
| **The Go live button** | Checks the code, updates the database, builds and publishes the site on Vercel, connects your domain, tells Supabase the new address for login emails, then opens the live site to make sure it works | 3 |
| You, once | Add 2 DNS records at the shop where you bought the domain (the button tells you exactly which) | 4 |
| Automatic, afterwards | Every push to GitHub updates the live site and runs new database migrations | "After going live" |

**Good to know before you start**

- **Use the personal GitHub account `LimJW01`**, the owner of the `LimJW01/jdmcornerz`
  repository, for everything here. Never a company account.
- **It costs nothing extra.** GitHub Actions and Vercel's free plan are enough to start; you only
  pay for the domain.
- **Pressing the button again is always safe.** Steps already done are left as they are, so if
  something stops half-way, fix it and press again.
- **Time needed:** about 30 minutes, then up to a few hours (rarely 48) for the domain to start
  pointing at the site.

---

## Part 1: Get the site ready (before going live)

Do these on your computer first, while still on `localhost`. They are also in the
"Before launch checklist" in [ROADMAP.md](ROADMAP.md).

1. **Support email.** Open `frontend/src/shared/constants/site.js` and replace `null` with the
   address people should write to, in quotes, e.g. `export const CONTACT_EMAIL = 'hello@jdmcornerz.com'`.
   It appears on the Privacy and Terms pages.
2. **Sample data.** In Supabase > **SQL Editor**, run `database/demo_data_remove.sql` to remove the
   made-up bookings, listings and meets. Their photos are other people's: remove them as
   [SAMPLE_PHOTOS.md](SAMPLE_PHOTOS.md) says. Replace the sample workshops and parts from `seed.sql` with
   real ones when you have them.
3. **"Prototype only" banner.** Once the sample data is gone, remove `<PrototypeBanner />` and its
   import from `frontend/src/App.vue`, and delete `frontend/src/app/layout/PrototypeBanner.vue`.
4. **Legal pages.** Have a lawyer read the Privacy Policy and Terms
   (`frontend/src/modules/site/content/`), and add the Bahasa Malaysia privacy notice (Malaysia's
   PDPA asks for both languages).
5. **Newest migrations.** If you built your database by hand, run every file in `database/migrations/`
   that it has not had yet in the SQL Editor, in date order. Part 3 marks all of them as done, so one
   you forgot would never run.
6. **Check and upload.** Run `npm run lint` and `npm run build` (both must finish without errors),
   then push to GitHub as usual.

---

## Part 2: One-time setup (about 15 minutes)

The button needs permission to work in Vercel and Supabase for you. You give it that by creating
4 keys and saving them in GitHub as **secrets**: GitHub keeps them locked, nobody (not even you)
can read them back, and they never appear in the code or in the run's logs.

### 2a. A Vercel account and its key

Vercel is the host that serves the site to visitors.

1. Go to [vercel.com](https://vercel.com) and choose **Sign Up** > **Hobby** > **Continue with
   GitHub**. Sign in as **`LimJW01`**. (You do not need to create a project: the button does.)
2. Open [vercel.com/account/settings/tokens](https://vercel.com/account/settings/tokens).
3. **Create Token**: name `jdm-cornerz-go-live`, scope **your personal account**, expiration **No
   expiration** (or 1 year, and make a new one when it runs out). Press **Create**.
4. Copy the token now (it is shown only once) and keep the tab open for step 2c.

### 2b. Three values from Supabase

1. **Access token.** In Supabase, click your avatar (top right) > **Account preferences** >
   **Access Tokens** > **Generate new token**. Name it `jdm-cornerz-go-live`, press **Generate**,
   and copy it (shown only once).
2. **Project ref.** Open the JDM Cornerz project. The ref is the code in the browser's address
   bar after `/project/`, e.g. `abcdefghijklmnop`. It is also the part before `.supabase.co` in
   `VITE_SUPABASE_URL` in your `.env.local` file.
3. **Publishable key.** **Project Settings** > **API Keys**: the **publishable** (or `anon`
   **public**) key. It is the same as `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`.

> Never copy the `service_role` (secret) key or the database password anywhere. The button does
> not need them, and they bypass every security rule.

### 2c. Save the 4 secrets in GitHub

1. Open [github.com/LimJW01/jdmcornerz](https://github.com/LimJW01/jdmcornerz) >
   **Settings** > **Secrets and variables** > **Actions**.
2. For each row: **New repository secret**, type the **Name** exactly as shown, paste the value,
   press **Add secret**.

   | Name | Value |
   |---|---|
   | `VERCEL_TOKEN` | The Vercel token from 2a |
   | `SUPABASE_ACCESS_TOKEN` | The Supabase access token from 2b |
   | `SUPABASE_PROJECT_REF` | The project ref from 2b, e.g. `abcdefghijklmnop` |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | The publishable key from 2b |

3. Check the page now lists all 4 names.

> **What these keys can do, and how to take them back.** The two tokens can manage your Vercel and
> Supabase accounts, which is why they are only stored as GitHub secrets. If you ever think one
> has leaked, delete it on the same page where you created it (Vercel > Tokens, Supabase > Access
> Tokens), make a new one, and update the secret in GitHub. The publishable key is public by design
> (it is inside the website anyway).

---

## Part 3: Press the Go live button

1. Open [github.com/LimJW01/jdmcornerz](https://github.com/LimJW01/jdmcornerz) >
   **Actions**. (If GitHub asks, press **I understand my workflows, go ahead and enable them**.)
2. In the list on the left choose **Go live**, then **Run workflow** on the right.
3. Fill in the two fields:
   - **Your domain**: e.g. `jdmcornerz.com` (no `https://`, no `www`).
   - **Database already set up by hand**: **tick it the first time.** Your database was built by
     running the migrations in the SQL Editor, so the button only notes them as done instead of
     running them again. Leave it unticked on later presses.
4. Press the green **Run workflow**. Click the new run to watch it: each step gets a green tick
   (about 3 minutes in total).

When it finishes, the run's page shows a **summary**:

```
✅ Database: recorded 26 migrations as already run (nothing re-run).
✅ Vercel: created the project "jdm-cornerz".
⏳ Domain: jdmcornerz.com is connected in Vercel. One thing left for you: ...
   | A     | @   | 76.76.21.21           |
   | CNAME | www | (a value from Vercel) |
✅ Supabase logins: Site URL is now https://jdmcornerz.com; redirect URLs: ...
✅ Live check: https://jdm-cornerz.vercel.app opens, its pages load and it reaches the database.
⏳ https://jdmcornerz.com does not open yet. That is normal for a few hours after adding the DNS records.
```

The site is now live at the `vercel.app` address in the summary. Open it: the home page should
show the workshops.

---

## Part 4: Point the domain at the site (the one step by hand)

1. Log in to the shop where you bought the domain (e.g. Exabytes, Shinjiru, Namecheap, GoDaddy or
   Cloudflare) and open the domain's **DNS** settings (sometimes called **DNS Management**,
   **Manage DNS** or **Zone Editor**).
2. Add the records from the run's summary, **exactly as shown there**:
   - If there is already an `A` record for `@`, or a `CNAME` for `www`, edit it instead of adding a
     second one.
   - If the summary also lists a `TXT` record, add it too (Vercel uses it to check the domain is
     yours).
3. Save, and wait. It usually takes minutes, sometimes a few hours.
4. Press **Go live** again (same domain, **untick** the box). When the summary shows
   `✅ Domain: ... point at the site` and `✅ Live check: https://jdmcornerz.com works`, you are
   live. Vercel switches on the padlock (HTTPS) by itself; there is nothing to buy or install.
5. In `frontend/index.html`, put your address in front of `/social-preview.jpg` (the `og:image`
   line), e.g. `https://jdmcornerz.com/social-preview.jpg`, and push. WhatsApp and Facebook then show
   the picture when someone shares a link.

---

## Part 5: Proper login emails (recommended)

Supabase's built-in email sender only allows a few emails per hour, which is fine for testing but
not for real visitors. Before inviting the public (this part is not automated, because it needs an
account with an email service):

1. Sign up with an email sending service with a free plan (e.g. [Resend](https://resend.com) or
   [Brevo](https://www.brevo.com)) and add your domain there.
2. The service shows a few more DNS records (to prove the emails really come from your domain).
   Add them at your domain shop, the same way as in Part 4.
3. Supabase > **Authentication** > **Emails** > **SMTP Settings**: switch on **Custom SMTP** and copy
   in the host, port, username and password the service gives you. Sender email:
   e.g. `noreply@jdmcornerz.com`, sender name: `JDM Cornerz`.
4. Supabase > **Authentication** > **Sign In / Providers** > **Email**: switch **Confirm email** back
   on, so new accounts must confirm their address.

---

## Part 6: Check the live site

The button already checked that the pages open and the database answers. Go through the rest
yourself on `https://jdmcornerz.com`:

- [ ] The padlock shows next to the address, and `www.jdmcornerz.com` lands on the same site.
- [ ] Sign up, log in and log out work.
- [ ] **Forgot password**: the email arrives, and its link opens the new site (not `localhost`).
- [ ] Photos load on cars and parts, and adding a photo works.
- [ ] The notification bell rings when something happens (e.g. someone saves your listing).
- [ ] Light and dark mode, and on a phone.
- [ ] Admin > **Problem log** is empty. If not, see [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

---

## After going live: making changes

Once the 4 secrets are in GitHub, the workflow **Update live site** runs by itself on every push
to `main`: it checks the code, runs new database migrations, publishes the new version and checks
the live site. You can watch it under **Actions**. If the code check fails, nothing is published
and the live site stays as it was.

| To change | Do this |
|---|---|
| The website | Work on `localhost` as now, then push. The live site updates within about 3 minutes. |
| The database | Add a new file in `database/migrations/` as usual. To try it on `localhost` first, run `npm run db:migrate` (see below) instead of pasting it into the SQL Editor. Then push: the live site gets it automatically, and it is never run twice. |
| A broken update | Vercel > the project > **Deployments**: open the last working one and choose **Promote to Production**. The previous version is back within seconds. |

**`npm run db:migrate` on this computer.** Add the same two Supabase values to your `.env.local`
file (they are never put into the website; only `VITE_` names are):

```
SUPABASE_ACCESS_TOKEN=the access token from Part 2b
SUPABASE_PROJECT_REF=the project ref from Part 2b
```

Then `npm run db:migrate` runs only the migrations the database has not had yet, each one
all-or-nothing, and `npm run db:list` lists them. Which ones have run is recorded in the database
table `supabase_migrations.schema_migrations`.

> **Ran a migration by hand in the SQL Editor anyway?** Then record it, so it is not run again:
> `npm run db:migrate -- --baseline` (or press **Go live** with the box ticked). This marks every
> migration file as done, so only do it when all of them really have been run.

> **Later, when there are real users:** consider a second, separate Supabase project for testing,
> so experiments on `localhost` never touch real people's data. Put that project's values in
> `.env.local`, keep the live project's in the GitHub secrets, and new migrations reach each
> project through its own `npm run db:migrate` or push.

---

## When a run fails

A failed run has a red cross under **Actions**. Click it: the summary says what went wrong in
plain words, and the failed step is marked. Fix it, then press the button again (or push).

| Message | What to do |
|---|---|
| `The setting ... is missing` | A secret from Part 2c is missing or misspelled. Add it with exactly that name. |
| `This database already has the tables, but no record ...` | Press **Go live** with **Database already set up by hand** ticked. |
| `... failed and was undone: ...` | That migration has a mistake. Nothing from it was kept; fix the file, push, and run again. |
| `Could not open the Vercel project: 403 ...` | The Vercel token is wrong, expired or for the wrong account. Make a new one (Part 2a) and update `VERCEL_TOKEN`. |
| `Could not add ... in Vercel: ...` | The domain is used by another Vercel account, or misspelled. Check the spelling; if it is yours on another account, remove it there first. |
| `Could not read the Supabase login settings: 401 ...` | The Supabase access token is wrong or deleted. Make a new one (Part 2b) and update `SUPABASE_ACCESS_TOKEN`. |
| `... does not work yet: the database answered 401` | `VITE_SUPABASE_PUBLISHABLE_KEY` or `SUPABASE_PROJECT_REF` does not match the project. |
| `Check the code` failed | The same mistake `npm run lint` shows on your computer. Fix it and push. |

---

## How the button works (for reference)

Everything it does is in the project, so it can be read, changed and checked:

| File | What it does |
|---|---|
| `.github/workflows/go-live.yml` | The **Go live** button: asks for the domain and the tick box |
| `.github/workflows/update-live-site.yml` | **Update live site**: runs on every push, once the secrets exist |
| `.github/workflows/publish-site.yml` | The steps both of them run, in order: check, build, database, upload, domain, Supabase, live check |
| `deploy/applyMigrations.mjs` | Runs new database migrations through Supabase's Management API (no database password needed) |
| `deploy/vercelProject.mjs` | Creates the Vercel project the first time |
| `deploy/prepareVercelOutput.mjs` | Packs the built site for Vercel, with the rule that lets addresses like `/cars/5` open directly |
| `deploy/findProductionAddress.mjs` | Finds the site's permanent `vercel.app` address |
| `deploy/connectDomain.mjs` | Adds the domain and `www` (forwarding to it) in Vercel, and lists the DNS records still needed |
| `deploy/configureAuthUrls.mjs` | Sets Supabase's Site URL and Redirect URLs, keeping `localhost` so local work still logs in |
| `deploy/checkLiveSite.mjs` | Opens the live pages and asks the database for a workshop, like a visitor's browser |
| `deploy/shared.mjs` | Helpers they share: reading the secrets, calling the APIs, writing the summary |

> `vercel.json` and `frontend/public/_redirects` hold the same "open any address" rule for hosts
> that build the site themselves (Vercel's own GitHub connection, Netlify or Cloudflare Pages),
> should you ever switch to one of those instead of the button. `vercel.json` also holds the site's
> security headers; the button reads them from there.
