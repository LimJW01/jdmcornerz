# Going live on your own domain

Today JDM Cornerz runs on `http://localhost:5173`, which only works on this computer. This guide
puts it on the internet at your own address (in the examples, `jdmcornerz.com`; use the domain you
buy). Follow the parts in order. Each step says exactly **where** to go and **what** to type.

**Good to know before you start**

- **No code has to change.** The website works out its own address (login and password emails use
  whatever address it is opened on), so nothing in `frontend/` or `backend/` needs editing for the new domain.
- **You never paste code anywhere.** Going live means typing a few values into three websites:

  | Website | What you enter there | Part |
  |---|---|---|
  | Vercel (the host that serves the site) | The 2 Supabase keys | 2 |
  | Your domain shop (where you bought the domain) | 2 DNS records that Vercel shows you | 3 |
  | Supabase | Your new web address | 4 |

- **Use the personal GitHub account `jdmcornerz`**, the owner of the `jdmcornerz/jdm-cornerz`
  repository, for everything here. Never a company account.
- **It costs nothing extra.** Vercel's free plan is enough to start; you only pay for the domain.
- **Time needed:** about 1 hour of clicking, then up to a few hours (rarely 48) waiting for the
  domain to start pointing at the site.

---

## Part 1: Get the site ready (before going live)

Do these on your computer first, while still on `localhost`. They are also in the
"Before launch checklist" in [ROADMAP.md](ROADMAP.md).

1. **Support email.** Open `frontend/src/shared/constants/site.js` and replace `null` with the address people should
   write to, in quotes, e.g. `export const CONTACT_EMAIL = 'hello@jdmcornerz.com'`. It appears on the
   Privacy and Terms pages.
2. **Sample data.** In Supabase > **SQL Editor**, run `database/demo_data_remove.sql` to remove the
   made-up bookings, listings and meets. Replace the sample workshops and parts from `seed.sql` with
   real ones when you have them.
3. **"Prototype only" banner.** Once the sample data is gone, remove `<PrototypeBanner />` and its
   import from `frontend/src/App.vue`, and delete `frontend/src/app/layout/PrototypeBanner.vue`.
4. **Legal pages.** Have a lawyer read the Privacy Policy and Terms (`frontend/src/modules/site/content/`), and add the
   Bahasa Malaysia privacy notice (Malaysia's PDPA asks for both languages).
5. **Check and upload.** Run `npm run lint` and `npm run build` (both must finish without errors),
   then push to GitHub as usual.

---

## Part 2: Put the site on Vercel

Vercel takes the code from GitHub, builds it, and serves it to visitors. Every time you push to
GitHub afterwards, it updates the live site by itself.

1. Go to [vercel.com](https://vercel.com) and choose **Sign Up** > **Continue with GitHub**. Sign in
   as **`jdmcornerz`**.
2. Choose **Add New...** > **Project**. Find **`jdm-cornerz`** in the list and press **Import**.
   (If it is not listed, press **Adjust GitHub App Permissions** and allow the repository.)
3. On the settings screen, check these. Vercel normally fills them in by itself:

   | Setting | Value |
   |---|---|
   | Framework Preset | Vite |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |

4. Open **Environment Variables** and add these two. The values are the same as in your
   `.env.local` file, or in Supabase > **Project Settings** > **API**:

   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | Your project URL, e.g. `https://abcdefgh.supabase.co` |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | The **publishable** (anon) key |

   > Only ever use the **publishable** key. Never put the `service_role` (secret) key or the
   > database password into Vercel, GitHub or any file: they bypass every security rule.

5. Press **Deploy** and wait about a minute. Vercel gives you a free address like
   `jdm-cornerz.vercel.app`. Open it: the home page should load with the workshops.

> Page addresses like `/cars/5` work when opened directly thanks to `vercel.json`, which is already
> in the project. (`frontend/public/_redirects` does the same job on Netlify or Cloudflare Pages, if you ever
> choose those hosts instead.)

---

## Part 3: Connect your domain

1. In Vercel, open the project > **Settings** > **Domains**.
2. Type your domain (`jdmcornerz.com`) and press **Add**. When asked, choose the recommended option,
   which also adds `www.jdmcornerz.com` and sends it to the main address.
3. Vercel now shows **DNS records** to add. Keep this page open. They usually look like this, but
   **always copy the exact values Vercel shows you**:

   | Type | Name (or Host) | Value (or Points to) |
   |---|---|---|
   | `A` | `@` | `76.76.21.21` |
   | `CNAME` | `www` | `cname.vercel-dns.com` |

4. In a new tab, log in to the shop where you bought the domain (e.g. Exabytes, Shinjiru, Namecheap,
   GoDaddy or Cloudflare). Open the domain's **DNS** settings (sometimes called **DNS Management**,
   **Manage DNS** or **Zone Editor**).
   - If there is already an `A` record for `@`, or a `CNAME` for `www`, edit it instead of adding
     a second one.
   - Add the two records exactly as Vercel shows them, and save.
5. Go back to Vercel. Within minutes to a few hours, both addresses show **Valid Configuration**.
   Vercel then switches on the padlock (HTTPS) by itself; there is nothing to buy or install.

---

## Part 4: Tell Supabase the new address

Logins, "Forgot password" and "Email me a login link" send people back to the site. Supabase only
allows addresses it knows, so add yours.

1. Supabase > **Authentication** > **URL Configuration**.
2. **Site URL**: change it to `https://jdmcornerz.com` and press **Save**.
3. **Redirect URLs** > **Add URL**, and add each of these:
   - `https://jdmcornerz.com/**`
   - `https://www.jdmcornerz.com/**`
   - `http://localhost:5173/**` (keep this one, so the site still works on your computer while you
     build new features)

---

## Part 5: Proper login emails (recommended)

Supabase's built-in email sender only allows a few emails per hour, which is fine for testing but
not for real visitors. Before inviting the public:

1. Sign up with an email sending service with a free plan (e.g. [Resend](https://resend.com) or
   [Brevo](https://www.brevo.com)) and add your domain there.
2. The service shows a few more DNS records (to prove the emails really come from your domain).
   Add them at your domain shop, the same way as in Part 3.
3. Supabase > **Authentication** > **Emails** > **SMTP Settings**: switch on **Custom SMTP** and copy
   in the host, port, username and password the service gives you. Sender email:
   e.g. `noreply@jdmcornerz.com`, sender name: `JDM Cornerz`.
4. Supabase > **Authentication** > **Sign In / Providers** > **Email**: switch **Confirm email** back
   on, so new accounts must confirm their address.

---

## Part 6: Check the live site

Open `https://jdmcornerz.com` and go through this list:

- [ ] The padlock shows next to the address, and `www.jdmcornerz.com` lands on the same site.
- [ ] Opening a page directly works, e.g. `https://jdmcornerz.com/workshops`.
- [ ] Sign up, log in and log out work.
- [ ] **Forgot password**: the email arrives, and its link opens the new site (not `localhost`).
- [ ] Photos load on cars and parts, and adding a photo works.
- [ ] The notification bell rings when something happens (e.g. someone saves your listing).
- [ ] Light and dark mode, and on a phone.
- [ ] Admin > **Problem log** is empty. If not, see [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

---

## After going live: making changes

| To change | Do this |
|---|---|
| The website | Work on `localhost` as now, then push to GitHub. Vercel rebuilds and updates the live site within about a minute. |
| The database | Add a new file in `database/migrations/` as usual and run it in Supabase > **SQL Editor**. The live site and `localhost` share the same database, so the change applies to both. |
| A broken update | Vercel > the project > **Deployments**: open the last working one and choose **Promote to Production**. The previous version is back within seconds. |

> **Later, when there are real users:** consider a second, separate Supabase project for testing,
> so experiments on `localhost` never touch real people's data. Put that project's keys in
> `.env.local`, keep the live project's keys in Vercel only, and run every new migration on both.
