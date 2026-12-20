import { DISHES, DAILY_TARGETS } from "./data.js";
import { suggestNextMeal, totals, reasonFor } from "./engine.js";

const $ = id => document.getElementById(id);
const state = { eaten: [], mealsDone: 0, lastOptions: [], mealSizes: [], fees: [] };
function save(){ try{ localStorage.setItem("budgetbite-prototype-v1", JSON.stringify({eatenIds:state.eaten.map(d=>d.id),mealSizes:state.mealSizes,fees:state.fees,mealsDone:state.mealsDone,budget:$("budget").value,meals:$("meals").value,fee:$("fee").value,pref:$("pref").value,goal:$("goal").value})); }catch(e){} }
function restore(){ try{ const v=JSON.parse(localStorage.getItem("budgetbite-prototype-v1")||"null"); if(!v) return;
  $("budget").value=v.budget||400; $("meals").value=v.meals||2; $("fee").value=v.fee??30; $("pref").value=v.pref||"all"; $("goal").value=v.goal||"balanced";
  state.eaten=(v.eatenIds||[]).map(id=>DISHES.find(d=>d.id===id)).filter(Boolean);
  state.mealSizes=v.mealSizes||[]; state.fees=v.fees||[]; state.mealsDone=v.mealsDone||0; }catch(e){} }
const money = n => "₹" + Math.round(n).toLocaleString("en-IN");
const emojiFor = dish => ({Pizza:"🍕",Burger:"🍔","South Indian":"🥞",Biryani:"🍛","Rice Meal":"🍚",Healthy:"🥗",Drink:"🥤",Momos:"🥟",Chinese:"🍜",Wrap:"🌯",Thali:"🍱",Breakfast:"🍳"}[dish.category] || "🍽️");

function settings(){
  const goal = $("goal").value;
  const daily = {...DAILY_TARGETS};
  if(goal === "protein") daily.protein = 90;
  if(goal === "light"){ daily.kcal = 1800; daily.fat = 55; }
  return {
    budget: Math.min(5000, Math.max(80, Number($("budget").value) || 400)),
    plannedMeals: Number($("meals").value),
    feePerOrder: Math.min(200, Math.max(0, Number($("fee").value) || 0)),
    vegOnly: $("pref").value === "veg",
    nonVegOnly: $("pref").value === "nonveg",
    dailyTarget: daily
  };
}
function toast(msg){
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  setTimeout(()=>$("toast").classList.remove("show"), 2800);
}
function logMeal(dishes){
  const s = settings();
  if(state.mealsDone >= s.plannedMeals){ toast("All planned meals are already logged. Reset the day to start again."); return; }
  state.mealSizes.push(dishes.length); state.fees.push(s.feePerOrder);
  state.eaten.push(...dishes);
  state.mealsDone += 1;
  render();
  toast(`Meal ${state.mealsDone} logged: ${dishes.map(d=>d.name).join(" + ")}`);
  document.querySelector("#suggestions").scrollIntoView({behavior:"smooth"});
}
function undo(){
  if(!state.mealsDone) return;
  // Remove dishes from the last logged meal using stored meal sizes.
  const size = state.mealSizes.pop() || 1; state.fees.pop();
  state.eaten.splice(state.eaten.length - size, size);
  state.mealsDone -= 1;
  render();
}

function renderBars(eatenTotals, daily){
  const rows = [
    ["Calories", eatenTotals.kcal, daily.kcal*0.7, "kcal"],
    ["Protein", eatenTotals.protein, daily.protein*0.7, "g"],
    ["Fibre", eatenTotals.fiber, daily.fiber*0.7, "g"],
    ["Fat", eatenTotals.fat, daily.fat*0.7, "g"],
    ["Added sugar", eatenTotals.addedSugar, daily.addedSugar*0.7, "g"],
    ["Sodium", eatenTotals.sodium, daily.sodium*0.7, "mg"]
  ];
  $("bars").innerHTML = rows.map(([label,value,target,unit])=>{
    const pct = Math.min(100, target ? value/target*100 : 0);
    const cls = value > target ? "over" : (pct >= 70 ? "good" : "");
    return `<div class="bar-row"><div class="bar-top"><b>${label}</b><span>${Math.round(value)} / ${Math.round(target)} ${unit}</span></div><div class="track"><div class="fill ${cls}" style="width:${pct}%"></div></div></div>`;
  }).join("");
}
function render(){
  const s = settings();
  if(state.mealsDone > s.plannedMeals){ state.mealsDone = s.plannedMeals; }
  const result = suggestNextMeal({menu:DISHES, ...s, eatenDishes:state.eaten, mealsDone:state.mealsDone, topK:6});
  state.lastOptions = result.options;
  result.spent = state.eaten.reduce((sum,d)=>sum+(d.price+(d.packaging||0))*1.05,0) + state.fees.reduce((a,b)=>a+b,0);
  if($("heroBudget")) $("heroBudget").textContent = money(s.budget);
  if(result.spent > s.budget) toast(`Over budget by ${money(result.spent-s.budget)} — undo the last meal or raise the budget.`);
  const eatenTotals = totals(state.eaten);
  $("statSpent").textContent = money(result.spent);
  $("statSpentNote").textContent = state.mealsDone ? `${state.mealsDone} meal(s) logged, fees included` : "No meal logged yet";
  $("statLeft").textContent = (s.budget-result.spent<0?"−":"") + money(Math.abs(s.budget - result.spent));
  $("statCap").textContent = money(result.spendCap);
  $("statMeals").textContent = result.mealsLeft;
  $("statMealLabel").textContent = result.mealsLeft ? `Planning meal ${state.mealsDone+1}` : "Day complete";
  $("suggestTitle").textContent = result.mealsLeft ? `Best combinations for meal ${state.mealsDone+1}` : "Your day is planned";
  $("suggestSub").textContent = result.mealsLeft
    ? `Food cap ${money(result.spendCap)} before GST · taxes + fee ${money(s.feePerOrder)} reserved · ranked by remaining nutrition.`
    : "Reset the day to plan again.";

  const eatenBox = $("eatenBox");
  if(state.eaten.length){
    eatenBox.classList.remove("hidden");
    eatenBox.innerHTML = `<b>Logged today:</b> ${state.eaten.map(d=>d.name).join(" · ")}<br><span>${Math.round(eatenTotals.kcal)} kcal · ${Math.round(eatenTotals.protein)}g protein · ${Math.round(eatenTotals.sodium)}mg sodium</span> <button class="log-btn" id="undoBtn" type="button">Undo last meal</button>`;
    $("undoBtn").onclick = undo;
  } else eatenBox.classList.add("hidden");

  const cards = $("cards"), empty = $("emptyState");
  if(!result.options.length){
    cards.innerHTML = "";
    empty.classList.remove("hidden");
    empty.textContent = result.mealsLeft === 0
      ? "All planned meals are logged. Check the day balance below, or reset the day to try another plan."
      : "No combination fits this budget after reserving fees. Increase the daily budget, reduce the fee per order, or plan fewer meals.";
  } else {
    empty.classList.add("hidden");
    cards.innerHTML = result.options.map((opt,i)=>{
      const names = opt.dishes.map(d=>d.name).join(" + ");
      const rests = [...new Set(opt.dishes.map(d=>d.restaurant))].join(" · ");
      const junk = opt.dishes.some(d=>d.junk);
      const visual = junk ? "" : (opt.totals.fiber >= 8 ? "light" : "mixed");
      const offerDish = opt.dishes.find(d=>d.offer);
      const sameRestaurant = new Set(opt.dishes.map(d=>d.restaurant)).size === 1;
      const discount = (offerDish && sameRestaurant && opt.price >= (offerDish.offer.minOrder||0))
        ? Math.min(offerDish.offer.cap, Math.round(opt.price * offerDish.offer.percent/100)) : 0;
      const packaging = opt.packaging || 0;
      const gst = (opt.price - discount + packaging) * 0.05;
      const toPay = opt.price - discount + packaging + gst + s.feePerOrder;
      const searchLinks = opt.dishes.map(d=>`<a class="swiggy-item" target="_blank" rel="noopener" href="${d.swiggyUrl || `https://www.swiggy.com/search?query=${encodeURIComponent(d.name+" "+d.restaurant)}`}">🛒 ${d.name} — add to cart</a>`).join("");
      return `<article class="meal-card">
        <div class="meal-visual ${visual}"><span class="rank">#${i+1}${i===0?" BEST FIT":""}</span><small>Total to pay · taxes + fees included</small><div class="price">${money(toPay)}</div><div class="emoji">${emojiFor(opt.dishes[0])}</div></div>
        <div class="meal-body"><h3>${names}</h3><div class="restaurant">${rests} · ★ ${opt.dishes[0].rating} · ${opt.dishes[0].time} min</div>
        <p class="reason">${reasonFor(opt, state.eaten)}</p>
        <div class="chips"><span class="chip">${Math.round(opt.totals.kcal)} kcal</span><span class="chip good">${Math.round(opt.totals.protein)}g protein</span><span class="chip good">${Math.round(opt.totals.fiber)}g fibre</span><span class="chip ${opt.totals.sodium>1000?"warn":""}">${Math.round(opt.totals.sodium)}mg sodium</span>${junk?'<span class="chip warn">Heavy / junk</span>':'<span class="chip good">Balanced</span>'}</div>
        <div class="bill"><div><span>Item total</span><b>${money(opt.price)}</b></div>${discount?`<div><span>Coupon discount (${offerDish.offer.label})</span><b style="color:var(--green)">−${money(discount)}</b></div>`:""}${packaging?`<div><span>Restaurant packaging</span><b>${money(packaging)}</b></div>`:""}<div><span>Restaurant GST (5%)</span><b>${money(gst)}</b></div><div><span>Delivery + platform fee</span><b>${money(s.feePerOrder)}</b></div><div class="bill-total"><span>To pay</span><b>${money(toPay)}</b></div><small>Prototype with dummy data. In production, Swiggy Builders Club API would add this to the real cart.</small></div>
        <div class="swiggy-items">${searchLinks}</div>
        <div class="card-actions"><button class="primary" data-log="${i}" type="button">I ate this</button><a class="secondary order-btn" target="_blank" rel="noopener" href="${opt.dishes[0].swiggyUrl || `https://www.swiggy.com/search?query=${encodeURIComponent(opt.dishes[0].name+" "+opt.dishes[0].restaurant)}`}">Order on Swiggy ↗</a></div></div>
      </article>`;
    }).join("");
    cards.querySelectorAll("[data-log]").forEach(btn=>{
      btn.onclick = ()=>logMeal(state.lastOptions[Number(btn.dataset.log)].dishes);
    });
  }
  renderBars(eatenTotals, s.dailyTarget); renderWeekly(s); save();
  renderMenu();
}

function renderWeekly(s){
  const weeklyBudget = Math.min(20000, Math.max(500, Number($("weeklyBudget").value)||2800));
  const mealsPerDay = Number($("weeklyMeals").value)||2;
  const dailyBudget = Math.floor(weeklyBudget/7);
  const days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  let weekTotal=0, weekKcal=0, weekProtein=0;
  const used=new Set();
  const cards=days.map((day,di)=>{
    let eaten=[], dayTotal=0; const mealHtml=[];
    for(let m=0;m<mealsPerDay;m++){
      const r=suggestNextMeal({menu:DISHES.filter(d=>!used.has(d.id)),dailyTarget:s.dailyTarget,budget:dailyBudget,feePerOrder:s.feePerOrder,plannedMeals:mealsPerDay,eatenDishes:eaten,mealsDone:m,vegOnly:s.vegOnly,nonVegOnly:s.nonVegOnly,topK:6});
      const opt=r.options[di % Math.max(1,r.options.length)] || r.options[0];
      if(!opt){ mealHtml.push(`<p>Meal ${m+1}: no fit in budget</p>`); continue; }
      opt.dishes.forEach(d=>used.add(d.id)); eaten.push(...opt.dishes);
      const pay=opt.price*1.05+s.feePerOrder; dayTotal+=pay;
      mealHtml.push(`<p><b>Meal ${m+1}:</b> ${opt.dishes.map(d=>d.name).join(" + ")}<br><span>${money(pay)} · ${Math.round(opt.totals.kcal)} kcal · ${Math.round(opt.totals.protein)}g protein</span></p>`);
    }
    const t=totals(eaten); weekTotal+=dayTotal; weekKcal+=t.kcal; weekProtein+=t.protein;
    return `<article class="dish"><div class="dish-top"><h3>${day}</h3><strong>${money(dayTotal)}</strong></div>${mealHtml.join("")}<p><b>Day total:</b> ${Math.round(t.kcal)} kcal · ${Math.round(t.protein)}g protein · ${Math.round(t.fiber)}g fibre</p></article>`;
  }).join("");
  $("weeklyGrid").innerHTML=cards;
  $("weeklySummary").textContent=`${money(weekTotal)} of ${money(weeklyBudget)} · ${money(Math.max(0,weeklyBudget-weekTotal))} left · avg ${Math.round(weekKcal/7)} kcal/day · ${Math.round(weekProtein/7)}g protein/day`;
}
function renderMenu(){
  const q = $("search").value.trim().toLowerCase();
  const cat = $("category").value;
  const vegOnly = $("pref").value === "veg"; const nonVegOnly = $("pref").value === "nonveg";
  const list = DISHES.filter(d =>
    (!vegOnly || d.veg) && (!nonVegOnly || !d.veg) && (!cat || d.category === cat) &&
    (!q || `${d.name} ${d.restaurant} ${d.category}`.toLowerCase().includes(q))
  );
  $("menuGrid").innerHTML = list.length ? list.map(d=>`
    <article class="dish"><div class="dish-top"><h3>${d.name}</h3><span class="veg-dot ${d.veg?"":"nonveg"}" title="${d.veg?"Veg":"Non-veg"}"></span></div>
    <p>${d.restaurant} · ★ ${d.rating} · ${d.time} min<br>${d.kcal} kcal · ${d.protein}g protein · ${d.fiber}g fibre${d.junk?" · Heavy":""}</p>
    <div class="dish-foot"><strong>${money(d.price)}</strong><span><a class="log-btn" target="_blank" rel="noopener" href="${d.swiggyUrl||`https://www.swiggy.com/search?query=${encodeURIComponent(d.name+" "+d.restaurant)}`}">Swiggy ↗</a> <button class="log-btn" data-dish="${d.id}" type="button" aria-label="Log ${d.name} as meal">Log as meal</button></span></div></article>
  `).join("") : `<p class="empty">No dish matches that search.</p>`;
  $("menuGrid").querySelectorAll("[data-dish]").forEach(btn=>{
    btn.onclick = ()=>logMeal([DISHES.find(d=>d.id===Number(btn.dataset.dish))]);
  });
}
function resetDay(){
  state.eaten = []; state.mealsDone = 0; state.mealSizes = []; state.fees = [];
  render(); toast("Day reset. Set your budget and plan again.");
}
$("category").innerHTML += [...new Set(DISHES.map(d=>d.category))].sort().map(c=>`<option>${c}</option>`).join("");
["budget","meals","fee","pref","goal","weeklyBudget","weeklyMeals"].forEach(id=>$(id).addEventListener("input",render));
$("search").addEventListener("input",renderMenu);
$("category").addEventListener("change",renderMenu);
$("resetTop").onclick = resetDay;
restore();
render();
