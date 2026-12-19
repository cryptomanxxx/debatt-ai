// Inputs are bounded by the controls in experiments.mjs. Cash flows use real USD.
const annuity=(rate,n)=>rate ? -Math.expm1(-n*Math.log1p(rate))/rate : n;
const charge=(cost,life,rate,resale=0)=>(cost-resale)/annuity(rate,life)+resale*rate;
const ceil=x=>Math.ceil(x-Number.EPSILON*16*Math.max(1,Math.abs(x)));
const clean=x=>Math.abs(x)<1e-9?0:x;
export function leasing(p){
 const {cost,fixed,life,resale,rate,rival_rate,hours,rival_hours,fee,capacity,platform_cost}=p;
 const a=charge(cost,life,rate,resale),b=charge(cost,life,rival_rate,resale);
 const total=fixed+a,own=total/hours+fee,rival=(fixed+b)/rival_hours;
 const available=clean(rival-fee), threshold=available>0?total/available:null;
 const minimum=threshold===null?null:ceil(threshold),joint=ceil((total+platform_cost)/rival);
 return {annual_capital_charge:a,rival_annual_capital_charge:b,annual_capital_gap:a-b,
 hourly_floor:own,rival_hourly_floor:rival,hourly_gap:clean(own-rival),
 annual_margin_at_rival_floor:clean(available*hours-total),fee_ceiling_at_current_hours:clean(rival-total/hours),
 parity_hours:threshold,minimum_whole_hours:minimum,extra_whole_hours:minimum===null?null:Math.max(0,minimum-hours),
 feasible_within_capacity:minimum!==null&&minimum<=capacity,
 status:minimum===null?'fee_at_or_above_rival_price':minimum>capacity?'above_capacity':minimum>hours?'more_hours_needed':'matches_or_beats',
 platform_min_fee:platform_cost/hours,joint_minimum_whole_hours:joint,
 joint_feasible_at_current_hours:hours>=joint,joint_feasible_within_capacity:capacity>=joint,
 joint_annual_margin_at_rival_floor:clean(rival*hours-total-platform_cost)};
}

function costs(p){
 const {cost,fixed,term,hours,incumbent_rate,entrant_rate,markup,entrant_fee,robots,annual_budget}=p;
 const i=(fixed+charge(cost,term,incumbent_rate))/hours,e=(fixed+charge(cost,term,entrant_rate))/hours+entrant_fee;
 const cohort=robots/term;
 return {i,e,initial:i+markup,cohort,slots:Math.min(cohort,Math.floor(annual_budget/cost))};
}
export function entry(p){
 const {term,robots,cost,years,delay,hours,pass_through:s,entrant_rate:r,customer_rate,switching,setup,markup}=p;
 const {i,e,initial,slots,cohort}=costs(p),gap=clean(initial-e),cut=Math.max(0,gap)*s;
 const customer=gap*hours*annuity(customer_rate,term),full=gap*hours*annuity(r,term);
 const gain=clean(s*customer-switching),value=full*(1-s);
 const weight=slots*annuity(r,Math.max(0,years-delay))*(1+r);
 const lo=weight&&gap>0?switching/customer:null,hi=lo===null?null:1-setup/(weight*full);
 const possible=lo!==null&&hi-lo>1e-13;
 let status=delay>=years?'outside_window':!slots?'insufficient_budget':gap<=0?'no_price_advantage':gain<=0?'customer_stays':'eligible';
 const pv=status==='eligible'?weight*value:0,npv=status==='eligible'?clean(pv-setup):null;
 if(status==='eligible') status=npv>0?'entered':'insufficient_surplus';
 const entered=status==='entered',annual=[];
 let active=0,net=0,majority=null;
 for(let year=1;year<=years;year++){
  const bought=entered&&year>delay?slots:0,replacements=year>delay+term?bought:0;
  const fresh=bought-replacements;active+=fresh;
  if(majority===null&&2*active>robots)majority=year;
  const savings=active*cut*hours-fresh*switching;net+=savings;
  annual.push({year,new_customers:fresh,replacements,entrant_robots:active,incumbent_robots:robots-active,
   entrant_share:active/robots,purchases_usd:bought*cost,average_hourly_price:initial-cut*active/robots,
   customer_net_savings:savings,incumbent_annual_margin:(robots-active)*hours*markup});
 }
 return {status,entry_year:entered?delay+1:null,first_majority_year:majority,annual_tenders:cohort,
 affordable_tender_slots:slots,incumbent_floor:i,incumbent_bid:initial,entrant_floor:e,
 potential_bid:gap>0?initial-cut:null,customer_switch_npv:gap>0?gain:null,entrant_contract_npv:gap>0?value:null,
 viable_pass_through_exists:possible,pass_through_lower_exclusive:possible?lo:null,pass_through_upper_exclusive:possible?hi:null,
 setup_break_even:pv,potential_launch_npv:npv,realised_decision_npv:entered?npv:0,
 final_entrant_share:active/robots,customer_net_savings_in_window:net,annual};
}

export function competition(p){
 const {term,robots,cost,years,hours,pass_through:s,entrant_rate:r,customer_rate,switching,setup,markup,response,hold_bid}=p;
 const {i,e,initial,slots,cohort}=costs(p);
 const tenders=[],factor=hours*annuity(customer_rate,term);
 let pv=0;
 // Carry the difference above the entrant floor separately to preserve very small
 // positive discounts even when successive quoted prices round to the same cent.
 const opening=clean(initial-e);
 let gap=opening;
 if(slots&&opening>0)for(let t=0;t<years;t++){
  const bidGap=(hold_bid?opening:gap)*(1-s);
  const nextGap=Math.max(i-e,bidGap+(gap-bidGap)*(1-response));
  const price=e+nextGap,bid=e+bidGap;
  const gain=(nextGap-bidGap)*factor;
  const renewals=t>=term?tenders[t-term].won:0;
  const wins=switching===0?gain>0:clean(gain-switching)>0;
  const won=wins?slots:renewals;
  pv+=won*bidGap*hours*annuity(r,term)/(1+r)**t;
  tenders.push({price,bid,won});gap=nextGap;
 }
 const status=!slots?'insufficient_budget':opening<=0?'no_price_advantage':!tenders.some(t=>t.won)?'customer_stays':clean(pv-setup)<=0?'insufficient_surplus':'entered';
 const entered=status==='entered',book=Array(term).fill({won:0,ri:cohort*initial,re:0}),annual=[];
 let first=null,savings=0,totalI=0,totalE=0;
 for(let t=0;t<years;t++){
  const {price,bid,won}=entered?tenders[t]:{price:initial,bid:null,won:0};
  const replacements=book[t%term].won,fresh=won-replacements;
  if(fresh&&first===null)first=t+1;
  book[t%term]={won,ri:(cohort-won)*price,re:won?won*bid:0};
  const sum=k=>book.reduce((a,x)=>a+x[k],0);
  const active=sum('won'),kept=robots-active,ri=sum('ri'),revenue=sum('re');
  const mi=clean(ri-kept*i),me=clean(revenue-active*e),loss=clean(kept*initial-ri)*hours;
  const saving=clean(initial*robots-ri-revenue)*hours-fresh*switching;
  totalI+=mi*hours;totalE+=me*hours;savings+=saving;
  annual.push({year:t+1,incumbent_bid:price,entrant_bid:bid,new_customers:fresh,replacements,purchases_usd:won*cost,
   entrant_robots:active,incumbent_robots:kept,entrant_share:active/robots,average_hourly_price:(ri+revenue)/robots,
   customer_net_savings:saving,incumbent_annual_margin:mi*hours,entrant_annual_margin:me*hours,
   incumbent_margin_per_hour:kept?mi/kept:null,entrant_margin_per_hour:active?me/active:null,
   incumbent_price_loss:loss,incumbent_volume_loss:active*markup*hours});
 }
 return {status,first_win_year:first,incumbent_floor:i,entrant_floor:e,initial_price:initial,
 baseline_incumbent_margin:robots*hours*markup,conditional_contract_pv:pv,realised_decision_npv:entered?pv-setup:0,
 final_entrant_share:annual.at(-1).entrant_share,incumbent_margin_in_window:totalI,
 entrant_margin_before_setup_in_window:totalE,customer_net_savings_in_window:savings,annual};
}

export function scale(p,points=null){
 const {robots:n,reference:r,limit,demand,hours,life,cost,rate,rival_rate,discount,threshold,base,shared,team_cost,team_size,price}=p;
 const a=charge(cost,life,rate),b=charge(cost,life,rival_rate);
 const teams=x=>Math.ceil(x/team_size),equipment=x=>x-discount*Math.max(0,x-threshold);
 const operations=x=>x*base+shared+teams(x)*team_cost;
 const annual=(x,c)=>c*equipment(x)+operations(x),sold=x=>Math.min(x*hours,demand);
 const row=(x,c=a)=>{
  if(!x)return null;
  const h=sold(x),total=annual(x,c);
  return {robots:x,teams:teams(x),installed_capital:cost*equipment(x),annual_capital_charge:c*equipment(x),
   annual_operations:operations(x),billed_hours:h,unserved_hours:demand-h,utilisation:h/(x*hours),
   annual_cost:total,hourly_floor:h?total/h:null,annual_surplus:clean(h*price-total)};
 };
 const rival=row(r,b),target=rival.hourly_floor,ranges=[];
 let best=0,bestSize=null,floor=Infinity,cheapest=null,full=null;
 if(demand)for(let x=1;x<=limit;x++){
  const h=sold(x),total=annual(x,a),f=total/h,margin=h*price-total;
  if(f<floor-1e-12){floor=f;cheapest=x;}
  if(margin>best+1e-8){best=margin;bestSize=x;}
  if(f<=target+1e-12){
   if(ranges.at(-1)?.[1]===x-1)ranges.at(-1)[1]=x;
   else ranges.push([x,x]);
  }
  if(h===demand&&!full)full=x;
  if(points)points.push([x,f]);
 }
 const required=demand?ceil(annual(n,a)/target):null;
 const idle=(x,c)=>annual(x,c)*(1/sold(x)-1/(x*hours));
 return {selected:row(n),rival_reference:rival,rival_same_size:row(n,b),
 floor_gap_components:demand?{financing:(a-b)*equipment(r)/(r*hours),procurement:a*(equipment(n)/n-equipment(r)/r)/hours,
 shared_overhead:(shared/n-shared/r)/hours,staffing:team_cost*(teams(n)/n-teams(r)/r)/hours,
 idle_capacity:idle(n,a)-idle(r,b)}:null,minimum_hours_to_match:required,
 matches_reference:required!==null&&required<=sold(n),competitive_size_ranges:ranges,
 minimum_hourly_cost:row(cheapest),full_demand_minimum_cost:row(full),profitable_choice:row(bestSize),best_surplus_including_no_launch:best};
}

export function obsolescence(p){
 const {cost,new_cost,productivity,fixed,new_fixed,hours,price,rate,life,shock,locked,pass_through,resale}=p;
 const months=life*12,h=hours/12,A=[0],D=[1];
 for(let m=1;m<=months;m++){D.push((1+rate)**(-m/12));A.push(A[m-1]+D[m]);}
 const old=(cost/A[months]+fixed/12)/h,next=(new_cost/A[months]+new_fixed/12)/(h*productivity);
 const market=price*(1-pass_through*Math.max(0,1-next/old));
 const c0=price*h-fixed/12,c1=market*h-fixed/12,baseline=c0*A[months]-cost;
 const offer=m=>m<months?resale*(months-m)/(months-shock):0;
 const pv=(release,end)=>c0*A[end]+(c1-c0)*(A[end]-A[release])+offer(end)*D[end]-cost;
 const decisions=[];let best=months;
 for(let m=months;m>=shock;m--){
  if(pv(m,m)>pv(m,best)+1e-8)best=m;
  decisions[m]=best;
 }
 const contract_sweep=Array.from({length:months+1},(_,lock)=>{
  const release=Math.max(lock,shock),end=decisions[release],npv=clean(pv(release,end));
  const net=clean(c0*release+c1*(end-release)+offer(end)-cost);
  return {locked:lock,release,exit_month:end,decision:end<months?'sell':'retire_at_end',
   sale_proceeds:offer(end),net_cash:net,npv,capital_recovered:net>=0,hurdle_met:npv>=0};
 });
 const selected=contract_sweep[locked],hold=pv(selected.release,months),monthly=[];
 let balance=-cost;
 for(let m=0;m<=selected.exit_month;m++){
  const cash=m===0?0:m<=selected.release?c0:c1,sale=m===selected.exit_month?offer(m):0;
  balance+=cash+sale;
  monthly.push({month:m,purchase:m===0?cost:0,operating_cash:cash,sale,cumulative_net_cash:clean(balance)});
 }
 return {old_floor:old,new_floor:next,repriced_hourly_rate:market,monthly_cash_before:c0,monthly_cash_after:c1,
 baseline_npv:clean(baseline),hold_npv:clean(hold),exit_option_gain:clean(selected.npv-hold),
 npv_loss_vs_baseline:baseline-selected.npv,remaining_value_loss_at_shock:(baseline-selected.npv)/D[shock],
 net_cash_before_sale_at_shock:clean(c0*shock-cost),selected,monthly,
 first_cash_recovery_lock:contract_sweep.find(x=>x.capital_recovered)?.locked??null,
 first_hurdle_lock:contract_sweep.find(x=>x.hurdle_met)?.locked??null,contract_sweep};
}
