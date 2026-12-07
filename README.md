# ProductWriter AI

**ProductWriter AI** is a full-stack MERN application that generates high-converting, SEO-optimized product descriptions for online stores (Shopify, WooCommerce, D2C) using **Google Gemini Vision & Generative AI**.

---

## Overview

Online merchants spend hours writing product titles, meta descriptions, bullet points, and alt text for every SKU. ProductWriter AI streamlines that workflow into seconds: enter basic product details—or simply upload a product photo—and receive a complete, store-ready SEO copy pack in **English** or **Urdu (RTL)**.

---

## Features

- **Smart Product Input Form**: Product name, category, dynamic key features list, target customer, tone (`premium`, `friendly`, `playful`, `technical`), and language (`English` or `Urdu`).
- **AI Vision Product Reading**: Optional product image upload analyzed by Gemini Vision to extract real visual details (colors, materials, finishes, design cues).
- **Complete SEO Output Pack**:
  - SEO Title (strictly under 60 characters)
  - Meta Description (strictly under 155 characters)
  - Short Description & Long Description
  - 5 Benefit-Driven Bullet Points
  - SEO & Shopify Tags
  - Accessible Image Alt Text
- **Interactive Controls**: One-click Copy button per field, live color-coded character counters, and per-field **Regenerate** without overwriting other fields.
- **Bulk CSV Mode**: Upload a product CSV, batch-generate descriptions for all rows, and download a formatted **Shopify Product Import CSV**.
- **Saved History**: All single and bulk generations are persisted in MongoDB with search, tone/language filtering, expandable detail view, and delete.
- **Security & Quota**: JWT authentication, backend-only Gemini API key, Express rate limiting, and a **10 free generations per day** quota per user.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19 (Vite), Tailwind CSS v4, React Router, Lucide Icons, PapaParse |
| **Backend** | Node.js, Express, Mongoose, Multer, Helmet, Express Rate Limit, JWT, bcryptjs |
| **Database** | MongoDB / MongoDB Atlas |
| **AI Engine** | Google Gemini API (`@google/genai` — `gemini-2.5-flash` multimodal) |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check for monitoring/Render |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT + quota |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + quota |
| `GET` | `/api/auth/me` | Bearer JWT | Get current user profile and daily quota |
| `POST` | `/api/generate` | Bearer JWT | Generate full SEO pack (supports `multipart/form-data` image upload) |
| `POST` | `/api/generate/regenerate` | Bearer JWT | Regenerate a single output field |
| `POST` | `/api/bulk` | Bearer JWT | Upload CSV and batch-generate + return Shopify CSV |
| `GET` | `/api/history` | Bearer JWT | List/search/filter saved generations |
| `DELETE` | `/api/history/:id` | Bearer JWT | Delete a saved generation |

---

## Screenshots

> Add screenshots of your deployed app to `docs/screenshots/` and link them below:

| Landing Page | Generator (English & Urdu) |
| --- | --- |
| ![Landing Page](docs/screenshots/landing.png) | ![Generator](docs/screenshots/generator.png) |

| Bulk CSV to Shopify Export | Generation History |
| --- | --- |
| ![Bulk Mode](docs/screenshots/bulk.png) | ![History](docs/screenshots/history.png) |

---

## Local Setup

### Prerequisites
- Node.js `>= 20`
- MongoDB (local or MongoDB Atlas connection string)
- Google Gemini API Key ([Google AI Studio](https://aistudio.google.com/))

### 1. Backend Setup (`/server`)
```bash
cd server
cp .env.example .env
# Edit .env and set MONGODB_URI, JWT_SECRET, and GEMINI_API_KEY
npm install
npm run dev
```
The API will start on `http://localhost:5000`.

### 2. Frontend Setup (`/client`)
```bash
cd client
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api (or rely on Vite dev proxy)
npm install
npm run dev
```
The frontend will start on `http://localhost:5173`.

---

## Deployment Guide

### 1. Database — MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for Render).
3. Copy the connection string for `MONGODB_URI`.

### 2. Backend — Render
1. Push this repository to GitHub.
2. In [Render](https://render.com), click **New + → Blueprint** and select your repo (uses `render.yaml`), or create a **Web Service** with:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Set environment variables in Render:
   - `MONGODB_URI`: your MongoDB Atlas URI
   - `JWT_SECRET`: a strong random string
   - `GEMINI_API_KEY`: your Google Gemini API key
   - `CLIENT_URL`: your Vercel frontend URL (e.g., `https://productwriter-ai.vercel.app`)
   - `DAILY_FREE_LIMIT`: `10`

### 3. Frontend — Vercel
1. In [Vercel](https://vercel.com), import the same GitHub repository.
2. Set **Root Directory** to `client`.
3. Framework Preset is automatically detected as **Vite** (`npm run build`, output `dist`).
4. Add Environment Variable:
   - `VITE_API_URL`: `https://<your-render-service>.onrender.com/api`
5. Deploy! `client/vercel.json` handles client-side SPA routing automatically.
