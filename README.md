# 🏁 Car Configurator

Pick a car — an icon, a current Audi Sport model, or a current BMW M car —
then customize its paint, wheels, brake calipers, rear wing, and ride
height. Every spec sheet (engine, horsepower, torque, 0–60, top speed, base
MSRP) is real data gathered from manufacturer and press sources, with a
source link per car.

Car silhouettes are original stylized illustrations, not reproductions of
any manufacturer's design.

## Cars included

- **Icons** — Chevrolet Corvette Stingray, Porsche 911 Carrera S, Toyota GR
  Supra 3.0, Nissan GT-R Premium
- **Audi Sport** — RS 3, RS 5 Sportback, RS 6 Avant performance, RS Q8
  performance
- **BMW M** — M2, M3 Competition xDrive, M4 Competition, M5 Sedan

## 1. Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## 2. Deploy to Vercel

1. Push this repo to GitHub (already done if you're reading this from the
   repo).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
   Vercel auto-detects Next.js — no build config, environment variables, or
   database needed.
3. Deploy.

## Updating car data

All car specs live in `lib/carData.ts` — add, remove, or edit entries
there (each needs a `bodyStyle` of `coupe`, `sedan`, `sportback`, `wagon`,
or `suv` so the illustration picks the right silhouette). The
customization UI and SVG illustration live in
`components/CarConfigurator.tsx`.

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS. No database, no
environment variables, no external API calls.
