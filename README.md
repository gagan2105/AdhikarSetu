# AdhikarSetu (अधिकारसेतु)

AdhikarSetu is an AI-powered welfare scheme discovery and rejection explanation portal built using the MERN stack (MongoDB, Express, React, Node.js) with Anthropic Claude API (model `claude-3-5-sonnet`) and Tesseract OCR.

Designed for low-literacy and regional-language Indian citizens, the application bridges the gap to government entitlements through:
1. **Eligibility Reasoning & Auto-Draft (Mile 01)**: Speak or type a situation to extract structured profiles, execute rule-matching over 26 active schemes, and generate draft cover note applications.
2. **Rejection Notice Explainer (Mile 02)**: Upload notice photos (OCR scan) or input text to translate legal bureaucracy into plain language, outline next steps, and prepare formal appeal letters.

---

## Technical Stack

* **Backend**: Node.js (v20+), Express.js 4, Mongoose, Zod (validation), Helmet & CORS (security), Pino & Morgan (loggers), Sharp & Tesseract.js (image scanning/OCR), Anthropic SDK.
* **Frontend**: React 18, Vite, Zustand (state), React Query (server-state), TailwindCSS (design system), React Hook Form, Web Speech API (STT & TTS).
* **Environment Configuration**: Multi-workspace npm setup with root script runners.

---

## Folder Structure

```
adhikarsetu/
├── package.json                     # root workspace config, concurrently scripts
├── docker-compose.yml
├── README.md
├── .github/workflows/ci.yml
├── server/                          # Node.js backend
│   ├── package.json
│   ├── Dockerfile
│   ├── .env.example
│   └── src/                         # Models, routes, controllers, services
└── client/                          # React + Tailwind frontend
    ├── package.json
    ├── Dockerfile
    ├── .env.example
    └── src/                         # Layouts, state stores, voice hooks, pages
```

---

## Development Setup

### Prerequisites
* **Node.js** (v20 or higher)
* **MongoDB** (Running locally on default port `27017` or Atlas URL)
* **Anthropic API Key** (Required for AI features)

### 1. Install Dependencies
Run `npm install` at the root directory to configure the monorepo workspaces:
```bash
npm install
```

### 2. Configure Environment Files
* Copy `/server/.env.example` to `/server/.env` and fill in your keys (e.g. `ANTHROPIC_API_KEY`, `MONGODB_URI`).
* Copy `/client/.env.example` to `/client/.env` (configured for localhost:5000 API by default).

### 3. Seed Welfare Schemes Database
Run the idempotent seed script to populate Mongoose collections with the 26 Indian Government Schemes:
```bash
# Parses schemes_dataset.csv, writes seedSchemes.json and upserts documents in MongoDB
npm run seed
```

### 4. Boot Dev Servers Concurrently
Start the Express server on port `5000` and the Vite client on port `5173` concurrently:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Running Test Suites

Run integration and unit tests for both server and client:
```bash
npm test
```
* **Backend**: Executes Jest integration test cases covering logins, guest creations, eligibility reasoning query loops, and rejection explanations using Supertest.
* **Frontend**: Executes Vitest component verification suites covering `SchemeCard` and `EligibilityForm` layout interactions.

---

## Docker Deployment

To run the complete stack (Database + Backend + Frontend) locally using Docker:
```bash
docker-compose up --build
```
Once active:
* **Client App**: http://localhost:8080
* **API Documentation**: http://localhost:5000/api/docs
* **Health Endpoint**: http://localhost:5000/api/health
