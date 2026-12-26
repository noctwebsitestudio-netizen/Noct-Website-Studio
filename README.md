# NOCT WEBSITES

**Websites Built to Make Your Business Stand Out.**  
*Your vision. Our digital craft.*

---

## Welcome to NOCT WEBSITES

**NOCT WEBSITES** is a complete, modern, professional web design and development platform built for an ambitious entrepreneur. Designed with a dark surface theme, electric blue glows (`#2563EB`), crisp typography, and responsive layouts, it is engineered to look and operate like an authentic digital agency.

---

## Website Structure & Pages

| Page | File | Purpose |
| :--- | :--- | :--- |
| **Home** | `index.html` | Hero with pure CSS abstract mockup, 6 core service cards, 4-step agency process, featured concept projects, honest value statements, and clear CTAs. |
| **Services** | `services.html` | Comprehensive breakdown of all 6 web services, deliverables, target businesses, and transparent estimation principles. |
| **Our Work** | `work.html` | Portfolio showcasing demonstration and concept projects with category filters and interactive modal specifications. |
| **Start a Project** | `start-project.html` | **The Core 16-Question Intake Engine**: Multi-step wizard, draft autosave, file drag-and-drop, dynamic social media repeater, review screen, mandatory Terms checkbox, and unique reference ID generation. |
| **Terms & Policies** | `terms.html` | Exact contractual principles from source document, preserving all original wording (including *"Payments made are generally refundable."*) and original numbering gaps. |
| **Privacy Policy** | `privacy.html` | Plain-language data governance explaining how the 16 form inputs and logo files are collected, stored, and managed. |
| **Contact** | `contact.html` | Clean communication page with configurable direct channels that gracefully hide if unconfigured. |
| **Owner Portal** | `admin.html` | Secure agency dashboard to view customer leads, filter by status, inspect all 16 submitted answers, and export leads as CSV or JSON. |
| **404 Page** | `404.html` | Branded not-found recovery page with navigation back to the homepage. |

---

## The 16 Customer Questions (Preserved Strictly)

The **Start a Project** form is organized into 4 logical sections plus a review step:

### SECTION A — Business Information
1. **Business Name** (`text`)
2. **Business Type** (`dropdown` with Retail, Restaurant/Cafe, Education, Healthcare, Technology, Personal Brand, Professional Services, E-commerce, Other + custom input)
3. **Services or Products** (`textarea`)
4. **Number of Pages** (`1–3`, `4–5`, `6–10`, `More than 10`, `You decide`)

### SECTION B — Branding
5. **Logo — Do you already have one?** (`Yes`, `No`, `Need Help`, `You decide` + drag-and-drop file upload supporting PNG, JPG, SVG, WebP < 5MB with live preview)
6. **Brand Colors** (`color picker` + `HEX code input` + descriptive names)
7. **Main Colors** (`color picker` + `palette selector`)

### SECTION C — Contact & Online Presence
8. **Contact Number** (`tel` with input validation)
9. **WhatsApp Number** (`tel` with "Same as Contact Number" quick button)
10. **Address** (`textarea`, optional)
11. **Google Maps Location** (`url` with link validation)
12. **Social Media Links** (Dynamic repeater: add/remove multiple profiles with platform selector)

### SECTION D — Website Features
13. **Do you need online booking?** (`Yes`, `No`, `You decide`)
14. **Do you want animations?** (`Yes`, `No`, `You decide`)
15. **Do you want a moving background?** (`Yes`, `No`, `You decide`)
16. **Do you want mouse effects?** (`Yes`, `No`, `You decide`)

### SECTION E — Review & Submission
* Complete summary table showing all 16 answers with quick "Edit Section" links.
* Mandatory unchecked checkbox: *"I have read and agree to the Terms & Policies."* Linking to `terms.html`.
* Duplicate-submission prevention and instant reference ID (`NOCT-2026-XXXX`).
* Downloadable JSON receipt for the customer.

---

## Supabase Database Integration & Security Architecture

The website connects to your Supabase project with enterprise-grade **Row Level Security (RLS)** to keep customer data completely confidential.

### 1. Database Setup in Supabase (1-Minute Setup)
1. Log in to your [Supabase Dashboard](https://supabase.com/dashboard) and open your project.
2. In the left navigation, click on the **SQL Editor** tab (icon looking like `>_`).
3. Click **New query**, open the file [`supabase/schema.sql`](supabase/schema.sql), copy its full contents, paste it into the editor, and click **Run**.
4. This creates the `project_requests` table with all 16 questions, performance indexes, and strict Row Level Security policies.

### 2. Create Your Agency Admin Account
To view, update, or delete confidential customer requests in `admin.html`:
1. In the Supabase Dashboard, go to **Authentication > Users**.
2. Click **Add User > Create User**.
3. Enter your administrator email and a strong password.
4. Use these credentials to sign in on `admin.html`.

### 3. Connect the Credentials
* **Local Development**: Copy `.env.example` to `.env` and fill in:
  ```env
  SUPABASE_URL=https://your-project-id.supabase.co
  SUPABASE_ANON_KEY=your-publishable-anon-key
  ```
  *(Never use the `service_role` secret key. The public `anon` key is all that is required!)*
* **Or Configure Directly via Portal**: Open `admin.html`, scroll to the bottom, enter your Supabase URL & Anon Key, and click **Save Storage Settings**.

### 4. Row Level Security (RLS) Guarantees
* **Public / Anonymous Visitors**: Can ONLY insert valid project requests where `terms_accepted = true`.
* **Zero Public Read Access**: Public users CANNOT query, view, or scrape customer submissions. Any unauthorized `SELECT` query returns 0 rows.
* **Administrator Access**: Only authenticated administrator sessions (via Supabase Auth) can read customer requests, update statuses, or delete records.

### 5. Offline Resilience
If a customer submits an inquiry while their device is offline or during a network failure, the inquiry is saved safely into the local offline queue and automatically retried when internet connectivity resumes.

---

## How to Run Locally

### Option 1: Direct in Any Web Browser
Simply double-click `index.html` to open it in Google Chrome, Microsoft Edge, Safari, or Firefox. All features (navigation, forms, drafts, review, and admin dashboard) work locally without any server!

### Option 2: Using the Included Node.js Server
Open a terminal in this project folder and run:
```bash
# Start the local development server (zero external packages required)
node server.js
```
Then visit:
* Website: `http://localhost:3000`
* Owner Portal: `http://localhost:3000/admin.html`

### Option 3: Run the Automated Test Suite
To verify the entire website, all 16 questions, and legal compliance:
```bash
node test/run-tests.js
```

---

## How to Edit Details & Customize

All important settings are organized into simple, clean files:

| What to Change | File to Edit |
| :--- | :--- |
| **Company Name & Tagline** | `js/config.js` (`siteConfig.brand`) |
| **Contact Email & WhatsApp** | `js/config.js` (`siteConfig.contact`) |
| **Theme Colors** | `css/main.css` (`:root` CSS variables) & `js/config.js` |
| **Services & Deliverables** | `js/config.js` (`siteConfig.services`) |
| **Portfolio Projects** | `data/projects.js` (add or edit projects) |
| **Terms & Policies** | `terms.html` |
| **Privacy Policy** | `privacy.html` |

---

## How to Publish Online (Free Hosting Options)

### 1. Vercel (Recommended)
1. Push this folder to a GitHub repository or drag-and-drop the folder into [Vercel](https://vercel.com).
2. Framework Preset: **Other / Static**.
3. Click **Deploy**. Your site will be live on a custom `.vercel.app` or your own domain!

### 2. Netlify
1. Log in to [Netlify](https://netlify.com).
2. Drag and drop the `noct-websites` folder onto the Netlify dashboard.
3. Your site goes live instantly with an SSL certificate.

### 3. GitHub Pages
1. Push the repository to GitHub.
2. Go to **Settings > Pages**.
3. Under **Branch**, select `main` (root) and click **Save**.
