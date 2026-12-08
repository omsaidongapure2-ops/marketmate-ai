# MarketMate AI

**A smart, approachable marketing assistant for small businesses.** MarketMate helps independent shops, cafés, restaurants, makers and home-based businesses find their voice, plan campaigns and get to know their customers—without an agency-sized budget.

**Live demo:** [market-ai-bay-sigma.vercel.app](https://market-ai-bay-sigma.vercel.app/)

> **AI demo mode:** The application works without an AI API key. In that case it clearly identifies generated content and campaign suggestions as demo responses. Analytics are simulated demonstration data and are not connected to social platforms.

## What you can do

- **Create an account** and manage a private business profile with category, location, contact information and audience.
- **Keep a product shelf** with product descriptions and prices.
- **Create social content** for Instagram, Facebook or WhatsApp in a professional, friendly, creative or promotional tone. Generate a caption, hashtags, product description and call to action; copy text and revisit saved creations.
- **Plan a campaign** around a product, audience, objective and budget. Review its suggested platforms, duration, strategy and expected outcomes, then save or remove the plan.
- **Explore customer segments** with useful age, interest, location and shopping-behaviour ideas; search segments and start content for one.
- **Browse thoughtful offers** with a reason behind each idea, then turn an offer into a post.
- **Review a marketing dashboard** with interactive Chart.js charts, campaign comparisons and explicitly simulated analytics.
- **Get practical improvement ideas** for content, timing, audience and promotions.
- **Update business details, manage products, get help and log out** from the responsive workspace.

## Technology

- Python 3.10+ and Flask
- SQLite, with foreign keys and a simple relational schema
- HTML, CSS and JavaScript (no frontend build step)
- Chart.js for interactive charts
- Optional Google Gemini API, accessed only by the Flask backend
- Werkzeug password hashing and Flask's HTTP-only session cookie

## Project layout

```text
MarketMate-AI/
├── backend/
│   ├── app.py
│   ├── ai.py
│   ├── database.py
│   ├── requirements.txt
│   ├── .env.example
│   └── routes/
│       └── api.py
├── api/
│   └── index.py
├── frontend/
│   ├── index.html
│   └── src/
│       ├── app.js
│       └── styles.css
├── tests/
│   └── test_api.py
├── requirements.txt
├── vercel.json
├── ecommerce_website/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── .gitignore
└── README.md
```

`ecommerce_website/` is the existing standalone storefront included alongside MarketMate AI as requested; it is not part of the marketing dashboard.

## Get started (Windows PowerShell)

From the project directory:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r backend\requirements.txt
Copy-Item backend\.env.example .env
py -m backend.app
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000), choose **Get started free**, and create an account. Python creates the SQLite database at `backend\marketmate.db` on the first run; the database file is excluded from Git.

If PowerShell prevents virtual-environment activation, run the interpreter and pip directly instead:

```powershell
py -m pip install -r backend\requirements.txt
py -m backend.app
```

## Optional Gemini setup

1. Copy `backend\.env.example` to `.env` in the project root.
2. Set `GEMINI_API_KEY` in `.env` on the server. Never place the key in frontend code or commit `.env`.
3. Optionally select a model with `GEMINI_MODEL` (defaults to `gemini-2.0-flash`).
4. Restart the Flask app.

When no key is configured, the app uses labelled, useful demo content. If Gemini is configured but unavailable or returns an invalid response, the app reports the error rather than silently presenting a demo response as live AI output.

For production, set a private random `FLASK_SECRET_KEY`, disable `FLASK_DEBUG`, and enable `COOKIE_SECURE=true` behind HTTPS.

## Deploy on Vercel

Import the GitHub repository into Vercel and deploy it. The repository includes the Python function entry point (`api/index.py`), Vercel configuration (`vercel.json`), and root dependency file. In Vercel project settings, add `FLASK_SECRET_KEY` as a long, random secret. Optionally add `GEMINI_API_KEY` and `GEMINI_MODEL` to enable Gemini; without a key the app uses labelled demo responses.

This Vercel configuration is for a public preview, not durable user data storage. SQLite is placed under `/tmp`, which is temporary in serverless functions; accounts and saved data may disappear between invocations and may not be shared between function instances. Do not use it for real customer accounts or important data. A persistent hosted database is required for production use.

After deployment, check `https://<your-project>.vercel.app/api/health` returns `{"status":"ok"}` and open the project URL. Vercel may prompt you to sign in or connect GitHub; complete authentication and any account prompts yourself.

## Using the application

1. Register with a name, email and password (at least 8 characters).
2. Open **My business** to save your profile and optionally add products and services.
3. Use **AI content studio** or **Campaign planner** to create and save marketing ideas.
4. Explore **Audience insights**, **Smart offers**, **Marketing analytics** and **AI suggestions**.
5. Search your campaign and audience lists, copy generated content, and manage saved campaigns and products.
6. Sign out from **Settings & help**.

There are no pre-seeded accounts or shared sample customer records. Each account sees only its own saved profile, products, campaign plans and generated content. Demo-mode offers, customer segments and AI suggestions are illustrative ideas, and the analytics page clearly labels all of its sample metrics.

## API overview

The JSON API is served from the same Flask origin:

| Endpoint | Purpose |
| --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` | Account and session |
| `GET`, `PUT`, `DELETE /api/business` | Read, save or clear business-profile details |
| `GET`, `POST /api/products`, `DELETE /api/products/<id>` | Product and service shelf |
| `GET`, `POST /api/campaigns`, `DELETE /api/campaigns/<id>` | Saved campaign plans |
| `POST /api/ai/content`, `GET /api/content` | Generate and retrieve saved content |
| `POST /api/ai/campaign` | Create an AI or demo campaign plan |
| `GET /api/segments`, `/api/offers`, `/api/analytics`, `/api/recommendations` | Audience ideas, offers and dashboard data |
| `GET /api/health` | Health check |

SQLite is isolated behind `backend/database.py`; set `DATABASE_PATH` to choose another SQLite file. The relational tables and foreign keys make a future migration to MySQL straightforward.

## Screenshots

Screenshots can be added here when a deployment or local capture is available.

## Tests

Install the requirements and run the API regression tests:

```powershell
py -m unittest discover -s tests -v
```
