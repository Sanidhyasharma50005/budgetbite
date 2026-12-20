# BudgetBite — Swiggy Hackathon Prototype

**Problem:** Students order meal-by-meal on Swiggy with no view of the day. A heavy lunch (pizza/chole bhature) blows both the daily budget and nutrition, and dinner becomes another junk order.

**Prototype solution:** Set a daily budget + number of meals. BudgetBite suggests meal combinations that fit the budget *including taxes and fees*, shows full nutrition (calories, protein, fibre, fat, sugar, sodium), and after you log a meal ("I ate this"), re-plans the next meal to balance the day — heavy lunch → lighter dinner.

**Dummy data:** 40 dishes with realistic prices/nutrition across 14 fictional restaurants. No live Swiggy data is used.

**Production path:** Swiggy Builders Club Food MCP (restaurant/menu search, cart, coupons, order) with per-user OAuth would replace the dummy dataset with live prices, real coupons and one-tap cart.

Live demo: https://budgetbite-alpha.vercel.app
