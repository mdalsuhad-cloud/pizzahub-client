# PizzaHub Client

Next.js 15 + JavaScript frontend starter for the PizzaHub assignment.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Included
- Responsive PizzaHub landing page
- Browse menu with name search, category/location filters and price sorting
- Pizza details pages
- Login and registration UI placeholders
- Dashboard preview
- Warm cream/red/orange visual system

## Important integration notes
The menu currently uses clearly illustrative demo data in `src/lib/data.js`. Replace it with API data and enforce `approved` + `active` status on the server. Login/register buttons are intentionally placeholders until Better Auth is configured. Do not deploy with demo content as real inventory or prices.
