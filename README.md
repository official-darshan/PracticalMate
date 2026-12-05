# PraticalMate

**PraticalMate** is a daily coding practice and skill-mastery web application built with Next.js, Prisma, PostgreSQL, and the Gemini API.

## Features

- **Structured Python 3.12 Knowledge Base**: 33 topics and 205 sub-topics with summaries, code examples, common pitfalls, best practices, difficulty levels, and study time estimates.
- **Guided Onboarding**: Profile setup (with cascading Country → State → City selection) and Subject → Topic → Sub-topic skill checklist.
- **Daily Coding Challenge (24-Hour Cycle)**: Generates one practical, natural-language problem per 24 hours tailored strictly to your active skills.
- **Code Review & 10-Point Rubric**: Submit solutions by pasting code or uploading `.py`/`.txt` files, scored across Correctness (`/4`), Efficiency (`/2`), Readability (`/2`), and Edge Cases (`/2`), plus revision notes and next-topic recommendations.
- **Coding Mentor**: Interactive Q&A grounded in the Python Knowledge Base.
- **Course Progress & History**: Track practice streaks, mastery percentage, total points, and view/copy/download past submitted code.
- **Verified Skill Card & PDF Certificate**: Live achievement card with a downloadable, digitally signed PDF certificate.
- **Light & Dark Themes + English & Hindi Support**: Configurable in Settings, with mobile-friendly bottom navigation.

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **Database & ORM**: PostgreSQL + Prisma
- **AI**: Google Gemini API (`@google/genai`)
- **PDF Generation**: `pdf-lib`

## Deployment (Render)

PraticalMate is configured for 1-click deployment on **Render** via [`render.yaml`](./render.yaml):

1. In the Render Dashboard, choose **New + → Blueprint** and select this repository.
2. Provide your `GEMINI_API_KEY` when prompted (`DATABASE_URL` and `AUTH_SECRET` are provisioned automatically).
3. Render builds the app, pushes the Prisma schema, seeds the 33-topic Python Knowledge Base, and starts the server.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `AUTH_SECRET`, and `GEMINI_API_KEY`.
3. Push the schema and seed the Knowledge Base:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
