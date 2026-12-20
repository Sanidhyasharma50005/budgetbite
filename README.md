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
- Estimated final bill on every card: item total + GST/taxes (est. 5%) + delivery/platform fee = To Pay, with taxes reserved inside the daily budget
- "Order on Swiggy" deep links open Swiggy search for each selected item to add to cart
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

## Real Swiggy cart integration (next step)

Direct in-app cart/order requires Swiggy Builders Club: its Food MCP server provides restaurant/menu search, `update_food_cart`, `get_food_cart`, coupons and `place_food_order` with OAuth 2.1 + PKCE. Building on localhost needs no approval, but production access is invite/application based and the user's OAuth redirect must be allowlisted. Until that approval, BudgetBite deep-links into Swiggy search and shows an estimated final bill; Swiggy confirms exact taxes, packaging, surge and offers at checkout. Docs: https://mcp.swiggy.com/builders
