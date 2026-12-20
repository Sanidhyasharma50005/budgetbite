# BudgetBite

BudgetBite plans food-delivery meals within a daily budget while balancing the day's nutrition.

Example: a student sets **₹300 for 2 meals**. If lunch is pizza or chole bhature, BudgetBite automatically ranks lighter dinner options such as idli, dosa, dal-rice or sprouts higher — without banning junk food.

## Features

- Daily budget, number of meals, and fee-per-order inputs
- Delivery/platform fees reserved inside the budget
- Veg-only filter and balanced / high-protein / lighter goals
- Recommendation engine scoring calories, protein, fibre, fat, added sugar and sodium
- Log what you actually ate; next-meal suggestions recalculate instantly
- Day nutrition progress bars, undo last meal, searchable menu
- Mobile-responsive Swiggy-inspired orange UI
- No backend required for the MVP — deploy as a static site

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or with Node:

```bash
npx serve .
```

## Test the engine

```bash
node tests/engine.test.mjs
```

## Push to GitHub

```bash
git init
git add .
git commit -m "Build BudgetBite meal planner"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/budgetbite.git
git push -u origin main
```

Create the empty `budgetbite` repository on GitHub first, without a README.

## Deploy on Vercel

1. Go to https://vercel.com/new
2. Import the GitHub repository.
3. Framework Preset: **Other**
4. Root Directory: `./`
5. Build Command: leave empty
6. Output Directory: leave empty / `.`
7. Click **Deploy**.

Every future push to `main` will redeploy automatically.

## Project structure

```text
budgetbite/
├── index.html
├── src/
│   ├── app.js       # UI state and rendering
│   ├── data.js      # Illustrative dish dataset
│   ├── engine.js    # Budget + nutrition recommendation engine
│   └── styles.css
├── tests/
│   └── engine.test.mjs
├── vercel.json
└── README.md
```

## Important note

Prices and nutrition values are illustrative demo estimates, not live Swiggy data and not medical advice. Verify them before real use. For production, replace `src/data.js` with a curated verified dataset or an approved official integration.
