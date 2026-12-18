# Putting the website online (free plan)

Cost: **$0**. Everything below uses free plans that need no payment card:
Vercel Hobby (hosting), Neon Free (database) and Vercel Blob (photos and documents).
Your address will be **https://ibrahimshehata.vercel.app**.

Passwords and keys go only into Vercel's settings pages. Never paste them into a chat, an email or GitHub.

---

## 1. Create your Vercel account (2 minutes)

1. Open **vercel.com** and choose **Sign Up**.
2. Choose the **Hobby** plan, then **Continue with GitHub**, and sign in with the GitHub account that owns `ibrahim-portfolio`.

## 2. Import the website (3 minutes)

1. In Vercel choose **Add New… → Project**.
2. Find **ibrahim-portfolio** and press **Import**. If it isn't listed, choose **Adjust GitHub App Permissions** and allow that repository.
3. Change **Project Name** to `ibrahimshehata`. This name becomes the address `ibrahimshehata.vercel.app`.
4. Leave **Framework** (Next.js), **Root Directory** and the build settings as they are.
5. Open **Environment Variables** and add these five, one per row:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SITE_URL` | `https://ibrahimshehata.vercel.app` |
   | `PAYLOAD_SECRET` | A long random text of at least 40 characters. Your password manager's generator works, or type random letters and numbers. You never need to remember it. |
   | `RATE_LIMIT_SALT` | Another long random text, different from the first |
   | `ADMIN_EMAIL` | The email you will use to sign in to the admin |
   | `ADMIN_PASSWORD` | A strong password of at least 12 characters, used only for your first sign-in |

6. Press **Deploy**. **The first deploy will fail. That is expected**, because the database doesn't exist yet.

## 3. Add the database and file storage (3 minutes)

1. Open the project, then the **Storage** tab.
2. **Database:** choose **Create Database → Neon** (Serverless Postgres), accept the **Free** plan and choose the region **Frankfurt (eu-central-1)**. It is the closest to the Gulf, and the website runs in Frankfurt too. Connect it to the `ibrahimshehata` project for all environments.
3. **Files:** choose **Create Database → Blob**, give it a name such as `portfolio-files` and connect it to the same project.

Vercel adds the database and storage keys to the project by itself (`DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`).

## 4. Deploy again

Open **Deployments**, then on the newest one press **⋯ → Redeploy**.

On this first successful build the site will:

- set up the database tables;
- create your owner account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`, so nobody else can register;
- load your approved content: 8 projects, 8 experience entries, 3 certificates, skills, About page and 14 videos.

## 5. Sign in and finish

1. Open **https://ibrahimshehata.vercel.app/admin** and sign in.
2. In Vercel, go to **Settings → Environment Variables** and **delete `ADMIN_PASSWORD`**. Your account keeps working. You can change the password in the admin under your account.
3. **Upload your CV:**
   - In the admin, open **Documents → Create New** and upload the PDF.
   - Set the kind to **CV**, tick **Approved for publication** and save.
   - Open **Settings → Site settings**, choose it as **Current CV** and save.
4. **Photos:** use **Photo inbox** in the admin. Nothing you upload is public until you approve it.

## 6. Tell Claude

Say that it's live. Claude will then check every page on the live site.

---

### What is free, and the limits

| Service | Free allowance | Your site today |
|---|---|---|
| Vercel Hobby | Personal, non-commercial sites | A personal portfolio |
| Neon Free | 1 GB database | Under 50 MB |
| Vercel Blob | 1 GB files, 10 GB downloads per month | Room for a few hundred site photos (each stored at most 2560 px) |

Photo uploads: Vercel accepts about 4.5 MB per upload, so the Photo inbox shrinks bigger photos in your browser
before sending them. The date each photo was taken is kept.

- **Slower first visit:** after 5 minutes without visitors the database sleeps, so the first visit after a quiet spell can take about a second longer.
- **If a free limit is ever reached:** that service pauses until the next month. You are never charged on the free plans.

### Later: your own .com (optional, paid)

`ibrahimshehata.com` was unregistered on 18 December 2026. At Cloudflare it costs about $10.50–11.20 per year, the same every year.

To use it, add it under **Settings → Domains** in Vercel and change `NEXT_PUBLIC_SITE_URL`. Nothing needs rebuilding, and the free address keeps working.
