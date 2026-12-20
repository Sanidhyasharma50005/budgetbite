export const NUTRIENTS = ["kcal","protein","fiber","fat","addedSugar","sodium"];
const NEED_ENOUGH = ["protein","fiber"];
const LIMIT_TO = ["fat","addedSugar","sodium"];

export function totals(dishes){
  const out = Object.fromEntries(NUTRIENTS.map(k=>[k,0]));
  for(const d of dishes) for(const k of NUTRIENTS) out[k]+=Number(d[k]||0);
  return out;
}
export function mealPenalty(t,target,scale,junkCount=0,previousWasJunk=false){
  let p=((t.kcal-target.kcal)/scale.kcal)**2;
  for(const k of NEED_ENOUGH) p+=(Math.max(0,target[k]-t[k])/scale[k])**2;
  for(const k of LIMIT_TO) p+=(Math.max(0,t[k]-target[k])/scale[k])**2;
  if(previousWasJunk) p+=0.15*junkCount;
  return p;
}
function combinations(pool,n,start=0,prefix=[],out=[]){
  if(prefix.length===n){out.push([...prefix]);return out;}
  for(let i=start;i<=pool.length-(n-prefix.length);i++){
    prefix.push(pool[i]); combinations(pool,n,i+1,prefix,out); prefix.pop();
  }
  return out;
}
export function mealTarget(daily,eaten,mealsLeft,plannedMeals,coverage=0.7){
  const scale={},target={};
  for(const k of NUTRIENTS){
    scale[k]=daily[k]*coverage/plannedMeals;
    target[k]=Math.max(0,daily[k]*coverage-(eaten[k]||0))/mealsLeft;
  }
  target.kcal=Math.max(target.kcal,0.4*scale.kcal);
  return {target,scale};
}
export function maxFoodSpend(budgetLeft,feePerOrder,mealsLeft,minMealCost=40){
  return Math.max(0,budgetLeft-feePerOrder*mealsLeft-minMealCost*(mealsLeft-1));
}
export function suggestNextMeal({menu,dailyTarget,budget,feePerOrder,plannedMeals,eatenDishes=[],mealsDone=0,vegOnly=false,nonVegOnly=false,topK=6,taxRate=0.05}){
  const mealsLeft=plannedMeals-mealsDone;
  const spent0=eatenDishes.reduce((s,d)=>s+(d.price+(d.packaging||0))*(1+taxRate),0)+feePerOrder*mealsDone;
  if(mealsLeft<=0) return {spendCap:0,target:null,options:[],mealsLeft:0,spent:spent0};
  const spent=eatenDishes.reduce((s,d)=>s+(d.price+(d.packaging||0))*(1+taxRate),0)+feePerOrder*mealsDone;
  const spendCap=Math.floor(maxFoodSpend(budget-spent,feePerOrder,mealsLeft,60*(1+taxRate)+feePerOrder)/(1+taxRate));
  const eaten=totals(eatenDishes);
  const {target,scale}=mealTarget(dailyTarget,eaten,mealsLeft,plannedMeals);
  const previousWasJunk=eatenDishes.some(d=>d.junk);
  const pool=menu.filter(d=>d.price+(d.packaging||0)<=spendCap && (!vegOnly||d.veg) && (!nonVegOnly||!d.veg));
  const scored=[];
  for(let n=1;n<=3;n++){
    for(const combo of combinations(pool,n)){
      const price=combo.reduce((s,d)=>s+d.price,0);
      const packaging=combo.reduce((s,d)=>s+(d.packaging||0),0);
      if(price+packaging>spendCap) continue;
      if(new Set(combo.map(d=>d.restaurant)).size>1) continue; // one Swiggy cart = one restaurant, one fee
      // A meal should be substantial, not just a drink/snack, unless budget is tiny.
      const t=totals(combo);
      if(spendCap>=70 && t.kcal<220) continue;
      const score=mealPenalty(t,target,scale,combo.filter(d=>d.junk).length,previousWasJunk);
      scored.push({score,price,packaging,dishes:combo,totals:t});
    }
  }
  scored.sort((a,b)=>a.score-b.score||a.price-b.price);
  // Avoid near-duplicate top cards sharing the same main dish.
  const picked=[],usedMain=new Set();
  for(const item of scored){
    const main=item.dishes[0].id;
    if(usedMain.has(main) && picked.length<topK-1) continue;
    picked.push(item); usedMain.add(main);
    if(picked.length===topK) break;
  }
  return {spendCap,target,scale,options:picked,mealsLeft,spent,eaten,taxRate};
}
export function reasonFor(option,eatenDishes){
  const t=option.totals;
  if(eatenDishes.some(d=>d.junk) && !option.dishes.some(d=>d.junk))
    return "Balances your heavy earlier meal with a lighter, fibre-rich choice.";
  if(t.protein>=20) return "High protein for the price — great value within budget.";
  if(t.fiber>=9) return "High fibre and filling, while keeping the day balanced.";
  if(t.sodium<=700) return "Lower sodium and easy on the stomach.";
  return "Best fit for your remaining budget and nutrition targets.";
}
