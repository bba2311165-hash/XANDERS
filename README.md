# Xanders Café Karachi — Online Food Ordering Web App

A full-stack online food ordering application and staff order management dashboard for **Xanders Café Karachi**.

## Key Features
- **Customer Ordering Storefront**: Browse Signature Plates and the full menu across 5 categories with live search, category filters, dietary notes, and prices in Pakistani Rupees (`Rs.`).
- **Automated Pricing & Discount Engine** (enforced on both client and server):
  - Line subtotal calculated as `Quantity × Price`.
  - **10% discount** applied strictly to individual food items priced **above Rs. 1,500** (`Rs. 1,500` and below receive no discount).
  - Separate delivery charges by Karachi area (free for Clifton Branch pickup).
  - Displays Original Subtotal, Discount, Discounted Subtotal, Delivery Charge, and Final Payable Amount live as quantities change.
- **Temporary Cart & Persistent Order Database**:
  - Browsing cart is kept in temporary browser session storage (`sessionStorage`) and clears automatically on checkout.
  - Confirmed orders are validated with Zod, repriced server-side, assigned a unique order number (`XND-XXXX`), and persisted to `data/orders.json`.
- **Order Tracking**: Customers can check status (`Pending`, `Preparing`, `Dispatched`, `Delivered`) by order number without exposing customer contact details.
- **Staff Order Management Dashboard**: Passcode-protected dashboard displaying customer contact/delivery details, itemized order tables, live status updates, CSV export, total sales KPIs, daily sales performance chart, and popular food items chart.

## Environment Variables
Copy `.env.example` to `.env` and configure:
- `STAFF_PIN` — Passcode for Staff Portal access (default demo value: `XANDERS2026`).
- `SESSION_SECRET` — Random secret string (16+ chars) for signing staff session tokens.
- `PORT` — HTTP port (defaults to `3000`).

## Local Development
```bash
npm install
npm run dev
```

## Build & Production Start
```bash
npm run build
npm run start
```

## Netlify Deployment Notes
- `netlify.toml` and `public/_redirects` are configured to run `npm run build`, publish `dist/`, apply SPA routing, and set security headers.
- For production hosting on Netlify where serverless filesystems are ephemeral, connect the `/api/*` endpoints to a managed database (such as Postgres, MongoDB Atlas, or Netlify Blobs) or deploy the Express server (`server.ts`) on a persistent Node host and proxy `/api/*` in `netlify.toml`.
