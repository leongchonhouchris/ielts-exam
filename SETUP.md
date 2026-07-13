# IELTS Exam Simulator — Deployment & Usage Guide

## Overview of the file structure

```
ielts-app/
├── index.html       ← The exam students open
├── admin.html       ← Your private backstage panel
├── questions.json   ← Active questions (edited via admin panel)
├── netlify.toml     ← Hosting configuration
└── SETUP.md         ← This guide
```

---

## Part 1 — Deploy to the web (one-time setup, ~20 minutes)

### Step 1 — Create a GitHub account

1. Go to **https://github.com** and click **Sign up**
2. Enter your email, create a password, choose a username
3. Verify your email address

### Step 2 — Create a new GitHub repository

1. Once logged in, click the **+** icon (top right) → **New repository**
2. Repository name: `ielts-exam` (or any name you like — no spaces)
3. Set visibility to **Public** (required for free Netlify hosting)
4. Click **Create repository**
5. Note your **username** and **repository name** — you will need these later

### Step 3 — Upload the files to GitHub

1. On your new repository page, click **uploading an existing file** (or drag-and-drop)
2. Drag all four files into the browser window:
   - `index.html`
   - `admin.html`
   - `questions.json`
   - `netlify.toml`
3. Click **Commit changes**

### Step 4 — Create a GitHub Personal Access Token

This allows the admin panel to update `questions.json` without you touching any code.

1. Click your profile picture (top right) → **Settings**
2. Scroll down to **Developer settings** (bottom of left sidebar) → click it
3. Click **Personal access tokens** → **Tokens (classic)**
4. Click **Generate new token (classic)**
5. Note / description: `IELTS Admin Panel`
6. Expiration: choose **No expiration** (or 1 year)
7. Tick the **repo** checkbox (this grants write access to your repository)
8. Click **Generate token**
9. **IMPORTANT: Copy the token now** — it starts with `ghp_...`
   You will not be able to see it again. Paste it somewhere safe temporarily.

### Step 5 — Create a Netlify account and deploy

1. Go to **https://netlify.com** and click **Sign up**
2. Choose **Sign up with GitHub** — this links your accounts automatically
3. After signing in, click **Add new site** → **Import an existing project**
4. Choose **GitHub** as the source
5. Authorize Netlify to access your GitHub
6. Find and click your `ielts-exam` repository
7. Build settings:
   - Build command: *(leave empty)*
   - Publish directory: `.` (a single dot)
8. Click **Deploy site**
9. Wait ~30 seconds. Netlify gives you a URL like `https://amazing-name-123456.netlify.app`
10. **Optional:** Click **Domain settings** → **Options** → **Edit site name** to give it a friendlier URL like `https://myclass-ielts.netlify.app`

Your exam is now live at that URL.

---

## Part 2 — Configure the admin panel (one-time)

1. Go to `https://your-site.netlify.app/admin.html`
2. Enter the admin password: **`ielts2024admin`**
   *(You can change this in `admin.html` — search for `ADMIN_PASSWORD` near the top of the `<script>` section)*
3. Fill in the **GitHub Connection Settings** at the top:
   - **GitHub Username**: your GitHub username (e.g. `johnsmith`)
   - **Repository Name**: `ielts-exam` (whatever you named it in Step 2)
   - **Personal Access Token**: paste the `ghp_...` token from Step 4
4. Click **Save Settings** — these are stored privately in your browser only

---

## Part 3 — Updating questions before each exam

1. Go to `https://your-site.netlify.app/admin.html`
2. Enter the admin password
3. Fill in or update:
   - **Task 1**: Chart type, question prompt, and upload your graph/chart image
   - **Task 2**: Essay type and question prompt
4. Click **Publish to Live Exam**
5. Wait ~10–15 seconds for Netlify to rebuild
6. Open `index.html` in a new browser tab to confirm the new questions are live
   *(you may need to do a hard refresh: Ctrl+Shift+R on Windows, Cmd+Shift+R on Mac)*

---

## Part 4 — Exam day workflow

1. Share the exam URL with students: `https://your-site.netlify.app`
2. Students complete the exam and click **Download Results (.html)**
3. They send you the downloaded `.html` file (via email, Google Drive, WeTransfer, etc.)

---

## Part 5 — Adding feedback (your OpenCode workflow)

1. Student sends you their `.html` results file (e.g. `IELTS_john_smith_2026-06-02.html`)
2. Open the file in OpenCode (drag it into your workspace, or open the folder)
3. Ask OpenCode to fill in the feedback, for example:

   > "Open IELTS_john_smith_2026-06-02.html and fill in the examiner feedback sections.
   > Task 1: Task Achievement band 6, comment '...'; CC band 6.5, comment '...'; etc.
   > Task 2: Task Response band 7, comment '...'; etc.
   > Overall Task 1 band: 6.5. Overall Task 2 band: 7."

4. OpenCode edits the HTML file, filling in all `id="fb1-..."` and `id="fb2-..."` fields
5. You send the updated HTML file back to the student
6. Student opens it in any browser — sees a clean report with scores and comments
7. Student can click **Print / Save PDF** to get a PDF copy for their records

### What the feedback fields are named (for reference)

**Task 1:**
- `fb1-ta-band` / `fb1-ta-comment` — Task Achievement
- `fb1-cc-band` / `fb1-cc-comment` — Coherence & Cohesion
- `fb1-lr-band` / `fb1-lr-comment` — Lexical Resource
- `fb1-gr-band` / `fb1-gr-comment` — Grammatical Range & Accuracy
- `fb1-overall` — Overall band score (e.g. `6.5`)
- `fb1-overall-comment` — Overall comment

**Task 2:**
- `fb2-ta-band` / `fb2-ta-comment` — Task Response
- `fb2-cc-band` / `fb2-cc-comment` — Coherence & Cohesion
- `fb2-lr-band` / `fb2-lr-comment` — Lexical Resource
- `fb2-gr-band` / `fb2-gr-comment` — Grammatical Range & Accuracy
- `fb2-overall` — Overall band score
- `fb2-overall-comment` — Overall comment

---

## Troubleshooting

| Problem | Solution |
|---|---|
| Exam shows "Unable to load exam" | The `questions.json` file is missing or corrupted. Re-upload it to GitHub. |
| Admin panel says "GitHub PUT failed: 401" | Your Personal Access Token is wrong or expired. Generate a new one (Step 4). |
| Admin panel says "GitHub PUT failed: 404" | Check that your username and repository name are spelled correctly. |
| Questions don't update after publishing | Hard-refresh the exam page: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows). |
| Image is very slow to load | The image file is large. Resize it to under 500KB before uploading. |
| Students can access admin.html | The admin page is password-protected by default. To add a second layer, see the commented-out section in `netlify.toml`. |

---

## Changing the admin password

Open `admin.html` in a text editor. Find this line near the top of the `<script>` section:

```javascript
const ADMIN_PASSWORD = 'ielts2024admin';
```

Change `ielts2024admin` to your preferred password. Save the file, then upload it to GitHub again (drag and drop into your repository on GitHub.com, commit the change).
