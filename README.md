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

## Verified nearby prices (20 Dec 2026)

Checked on the user's Swiggy account for Thatipur, Gwalior: Poha ₹70 (Radha Ki Rasoi), Idli Sambar ₹84 (Indian Coffee House), Masala Dosa ₹129 (The Urban Fork), Dal Rice ₹115 (Radhika Bhojanalay), Rajma Chawal ₹148 (Indian Food Court), Chole Bhature ₹90 (Jai Maa Kali), Margherita Regular ₹115 (Domino's), Veg Biryani ₹180 (Shree Ji), Paneer Roll ₹189 (Shere Punjab), Sprouts Salad ₹119 (Jageshwari Juice Center), Curd Rice ₹125 (Indian Coffee House), Veg Thali ₹179 (The Urban Fork). Charges seen: restaurant GST 5%, platform fee ₹17.98 incl. GST, delivery ₹37 waived by Swiggy One (free delivery above ₹49 on many restaurants), no packaging charge in the sample bill, and no coupon codes available for the checked cart — so the site defaults fees to ₹18/order and applies no coupon discount. Prices/offers change; re-verify before relying on them.

## Exact Swiggy cart bills checked (20 Dec 2026, Thatipur)

Built in the user's signed-in Swiggy cart, no order placed. In every cart, "Apply Coupon" showed **No Coupons Found** on Swiggy web despite percent-off badges seen in listings — so no coupon discount is applied in BudgetBite until a real applicable coupon is verified. Only saving: Swiggy One free delivery.

| Cart | Item total | Packaging | GST | Platform | Delivery | To Pay |
|---|---:|---:|---:|---:|---:|---:|
| Truth Bowl: Rajma Chawal Bowl ₹199 + Dal Makhani Bowl ₹209 | ₹408 | ₹37.64 | ₹22.28 | ₹17.98 | ₹44 FREE | **₹486** |
| The Delight: Dal Tadka ₹179 + Sev Bhaji ₹169 | ₹348 | ₹5.00 | ₹17.65 | ₹17.98 | ₹44 FREE | **₹389** |
| The Urban Fork: Veg Thali ₹179 + Masala Dosa ₹129 | ₹308 | ₹0 | ₹15.40 | ₹17.98 | ₹39 FREE | **₹341** |
| Faasos: Masala Paneer Tikka Wrap ₹199 | ₹199 | ₹22.91 | ₹11.10 | ₹17.98 | ₹44 FREE | **₹251** |

GST is 5% of (item total + packaging). Packaging varies sharply by restaurant (₹0–₹38), so BudgetBite now stores packaging per verified dish and reserves it in the budget.

Batch 2 (20 Dec 2026): all remaining 36 dishes verified against nearby Swiggy listings for Thatipur, Gwalior (exact listed name, restaurant, price, rating, delivery time), including Fruit Bowl corrected to Classic Fruit Bowl ₹120 at Fruity Nukkad. Top discount-badge restaurants seen: The Delight 70% up to ₹70; Truth Bowl, LunchBox, Faasos, Firangi Bake 60% up to ₹120 — but web cart coupon tests showed no applicable coupons, so discounts are only applied in BudgetBite when a coupon is verified in-cart.
