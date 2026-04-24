# Missing Child Alert Network (CCMAS India)

## Overview

A full-stack missing child alert system for India. Police file reports via an authorized portal, HQ reviews and approves them, and citizens receive alerts. Citizens sign in via Clerk/Google. Police/HQ use manual username+password login.

## Architecture

- **Frontend**: React + Vite (`artifacts/web`, port 22333, pnpm filter `@workspace/web`)
- **API Server**: Express 5 (`artifacts/api-server`, port 8080)
- **Database**: PostgreSQL + Drizzle ORM (`lib/db`)
- **Auth (Citizens)**: Clerk (Google/email sign-in via `@clerk/clerk-react`)
- **Auth (Police/HQ)**: Manual username+password stored in Zustand persist (`auth-store.ts`)

## Authentication Roles

| Role | Login Method | Key Credentials |
|------|-------------|----------------|
| Citizen | Clerk (Google/email) | Via "Citizen Sign In" button in header |
| HQ Admin | Manual | `hq_admin` / `hq@2024` |
| HQ Reviewer | Manual | `hq_reviewer` / `review@2024` |
| Officer (demo) | Manual | `officer_sharma` / `sharma@123` |
| Officer (demo) | Manual | `cwc_admin` / `cwc@2024` |

## Registration Flow

1. New police station submits "Create Police Login" form
2. Request goes into `pendingRegistrations` in `auth-store.ts` — NOT auto-logged in
3. HQ sees pending requests in "Pending Stations" tab of the Authorized Portal
4. HQ approves → account moved to `customAccounts` → station can now log in
5. HQ rejects → request deleted

## HQ Review Flow (Reports)

1. Officer files a missing child report → `aiReviewStatus: "Pending"` 
2. HQ logs in → "HQ Review Queue" tab shows all pending reports
3. HQ can Approve & Broadcast, Needs Modification, or Mark as False

## Database Tables

- `missing_children` — all missing child reports (mapped to `MissingChild` interface)
- `case_leads` — sighting leads per case
- `alert_subscribers` — citizens opted in for SMS alerts (phone, state, city, lat/lng, radius_km)
- `broadcast_log` — per-recipient SMS delivery audit log

## SMS Alert Broadcast

- Citizens enter a 10-digit Indian mobile in the "Get Local Alerts" dialog (header).
- Subscription stored in `alert_subscribers`; phone normalized to E.164 (`+91…`).
- When a case is created OR updated such that `status="Missing"` AND `aiReviewStatus="Passed"` (HQ approval), the API server iterates subscribers in the same `stateCode`, filters by Haversine distance ≤ `radius_km` from the case's last-seen lat/lng (when both sides have coordinates), and sends an SMS via Twilio.
- API endpoints: `GET /api/subscribers/status`, `POST /api/subscribers`, `DELETE /api/subscribers/:phone`, `POST /api/cases/:id/broadcast` (manual re-broadcast).
- If Twilio is not configured, subscriptions are still saved; broadcast is a no-op until `TWILIO_*` secrets are set.

## Key Files

- `artifacts/web/src/lib/auth-store.ts` — HQ/police auth, registration, pending approvals
- `artifacts/web/src/lib/store.ts` — alert store (Zustand persist + API sync)
- `artifacts/web/src/pages/authorized.tsx` — police/HQ portal (login, dashboard, HQ review)
- `artifacts/web/src/components/hq-review-panel.tsx` — HQ report review UI
- `artifacts/web/src/components/report-form.tsx` — report form with location picker map
- `artifacts/web/src/components/header.tsx` — Clerk citizen sign-in + authorized portal button
- `artifacts/api-server/src/routes/missing-children.ts` — CCMAS REST API routes

## Key Commands

- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/web run dev` — run frontend locally

## Secrets Required

- `VITE_CLERK_PUBLISHABLE_KEY` — Clerk publishable key for frontend
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` — Clerk publishable key (fallback)
- `CLERK_SECRET_KEY` — Clerk secret key for API server proxy
- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned)
- `TWILIO_ACCOUNT_SID` — Twilio account SID (optional; enables SMS broadcast)
- `TWILIO_AUTH_TOKEN` — Twilio auth token (optional; enables SMS broadcast)
- `TWILIO_PHONE_NUMBER` — Twilio sender number in E.164, e.g. `+15551234567` (optional; enables SMS broadcast)
