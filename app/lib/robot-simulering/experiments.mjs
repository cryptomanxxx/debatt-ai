import {leasing,entry,competition,scale,obsolescence} from './industry.mjs';

export function industryConfigs({s,m,number,usd,pct,raw}) {
 const dollars=x=>x==null?'—':'$'+number(x,4);
 const mo=x=>x==null?'None':x+' mo';
 const rate=(key,label,val)=>s(key,label,0,.25,.005,val,pct);
 const rates=[rate('incumbent_rate','Incumbent capital cost',.10),rate('entrant_rate','Entrant capital cost',.04)];
 const funding=[rate('rate','Fleet capital cost',.10),rate('rival_rate','Rival capital cost',.04)];
 const market={robots:1000,term:4,years:12,hours:3600,cost:35000,fixed:7250,customer_rate:.04};
 const switching=s('switching','Cost to switch per robot',0,6000,100,0,usd);
 const share=s('pass_through','Cost advantage offered to buyers',0,1,.05,.5,pct);
 const budget=s('annual_budget','Annual equipment budget',0,10500000,35000,5250000,usd);
 const setup=s('setup','Launch cost',0,10000000,50000,1000000,usd);
 const fee=s('entrant_fee','Entrant software fee / h',0,2,.05,0,usd);
 const years=s('years','Tender years',4,30,1,12);
 const status={entered:'Entry',customer_stays:'Customers stay',insufficient_surplus:'Setup cost too high',insufficient_budget:'Budget too low',outside_window:'No tenders',no_price_advantage:'No cost advantage'};
 const decision=memo=>m('Market outcome',status[memo],x=>x);
 const annualRows=r=>r.annual.filter((v,i)=>i<4||v.year%5===0||v.year===r.annual.length);
 const newCost=s('new_cost','Successor price',2000,70000,500,12000,usd);
 return [
 {
  title:'Cost of Capital & Robot Leasing',file:'leasing.py',
  desc:'How many hours must a lessor sell to match a rival with cheaper capital?',
  method:'Annual payments include capital recovery and the required real return. Both firms pay $7,250 in annual operating costs. A separate negotiation assumes a platform that costs $1,800 per year to operate. The time limit is 8,760 hours. An unattainable price has no finite hour threshold.',
  fixed:{fixed:7250,capacity:8760,platform_cost:1800},
  presets:[['Equal rates',{rate:.04}],['3,900 hours',{hours:3900}],['Paid software',{hours:4200,fee:.60}]],
  fields:[...funding,s('hours','Billed hours / year',1,8760,1,3600),s('rival_hours','Rival hours / year',1,8760,1,3600),s('fee','Extra software fee / h',0,6,.05,0,usd),s('cost','Installed cost',10000,100000,500,35000,usd),s('resale','Resale at retirement',0,10000,500,0,usd),s('life','Useful life (years)',1,10,1,4)],
  run:p=>{
   const r=leasing(p);
   return {r,metrics:[m('Your cost / h',r.hourly_floor,dollars),m('Rival cost / h',r.rival_hourly_floor,dollars),
    m('Minimum billed hours',r.minimum_whole_hours,x=>x==null?'No match':number(x)),m('Annual surplus at rival price',r.annual_margin_at_rival_floor,usd)],
    insight:({matches_or_beats:'You can match the rival’s price at the selected hours.',more_hours_needed:number(r.extra_whole_hours)+' additional hours would cover the gap.',above_capacity:'Matching the rival would take more hours than there are in a year.',fee_at_or_above_rival_price:'The fee alone absorbs the entire rival price.'})[r.status],
    bars:{title:'Annual capital recovery per robot',data:[['Your fleet',r.annual_capital_charge],['Rival',r.rival_annual_capital_charge]],fmt:usd},
    table:{heads:['Negotiated software fee','Threshold'],rows:[['Platform needs / h',dollars(r.platform_min_fee)],['Fleet can pay / h',dollars(r.fee_ceiling_at_current_hours)],['Hours to cover both',number(r.joint_minimum_whole_hours)]]}};
  }
 },
 {
  title:'Institutional Capital & Market Entry',file:'entry.py',
  desc:'Can a lower-cost lessor win enough contracts to recover its launch costs?',
  method:'One thousand robots with staggered four-year agreements. Each machine costs $35,000 and bills 3,600 hours a year. The incumbent holds its price. Customers discount at 4%. Launch value covers all payments on signed leases, including those after the final tender year. Customer savings cover the displayed years only.',
  fixed:{...market,markup:0},
  presets:[['Limited capital',{annual_budget:3500000}],['Full capacity',{annual_budget:8750000}],['Switching costs',{switching:2600}],['Better offer',{switching:2600,pass_through:.6}]],
  fields:[...rates,budget,setup,switching,share,fee,years,s('delay','Years before launch',0,12,1,0)],
  run:p=>{
   const r=entry(p);
   return {r,metrics:[decision(r.status),m('Final entrant share',r.final_entrant_share,pct),m('Net present value of entry decision',r.realised_decision_npv,usd),m('Total customer savings',r.customer_net_savings_in_window,usd)],
    insight:r.viable_pass_through_exists?'For both sides to benefit, the offer must pass on more than '+pct(r.pass_through_lower_exclusive)+' and less than '+pct(r.pass_through_upper_exclusive)+' of the advantage. Bounds are rounded.':'No fixed offer covers both the customer’s switching cost and the entrant’s launch cost under these assumptions.',
    line:{title:'Share of active contracts (%)',series:[['New entrant',r.annual.map(x=>[x.year,x.entrant_share*100])],['Incumbent',r.annual.map(x=>[x.year,(1-x.entrant_share)*100])]],xlabel:'Year',yfmt:raw},
    table:{heads:['Year','New clients','Replacements','Price / h'],rows:annualRows(r).map(x=>[x.year,x.new_customers,x.replacements,usd(x.average_hourly_price)])}};
  }
 },
 {
  title:'Price Competition & Margin Compression',file:'competition.py',
  desc:'Can an incumbent keep its customers while losing the entire surplus above its required return?',
  method:'One thousand four-year leases renew in staggered groups. Annual surplus includes capital recovery at each firm’s required return. The entrant’s setup cost enters its launch decision separately. The incumbent cuts prices only after launch. These bidding rules are illustrative strategies.',
  fixed:market,
  presets:[['Hold price',{response:0}],['Match bids',{response:1}],['Protect customers',{switching:2600}],['Fixed rival bid',{response:1,hold_bid:true}]],
  fields:[s('response','Share of rival discount matched',0,1,.05,.5,pct),s('markup','Initial markup / h',0,2,.05,.60,usd),switching,share,
   {key:'hold_bid',label:'Entrant offer',values:[false,true],value:false,fmt:v=>v?'Fixed':'Updated annually'},...rates,budget,setup,fee,years],
  run:p=>{
   const r=competition(p),a=r.annual.at(-1);
   return {r,metrics:[decision(r.status),m('Final incumbent share',1-r.final_entrant_share,pct),m('Final incumbent surplus / year',a.incumbent_annual_margin,usd),m('Total customer savings',r.customer_net_savings_in_window,usd)],
    insight:'In year '+p.years+', lost customers reduce incumbent surplus by '+usd(a.incumbent_volume_loss)+' and lower prices on retained contracts reduce it by '+usd(a.incumbent_price_loss)+'.',
    line:{title:'Annual surplus above required return (million USD)',series:[['Incumbent',r.annual.map(x=>[x.year,x.incumbent_annual_margin/1e6])],['Entrant',r.annual.map(x=>[x.year,x.entrant_annual_margin/1e6])]],xlabel:'Year',yfmt:raw},
    table:{heads:['Year','Incumbent bid','Rival bid','Rival share'],rows:annualRows(r).map(x=>[x.year,usd(x.incumbent_bid),usd(x.entrant_bid),pct(x.entrant_share)])}};
  }
 },
 {
  title:'Economies of Scale in Robot Fleets',file:'scale.py',
  desc:'Compare the fleet with the lowest hourly cost, the most profitable size and the smallest fleet able to fill every order.',
  method:'Search from 1 to 2,000 robots. Each robot has a four-year life, a $35,000 list price, 3,600 annual hours and $5,000 base spending. The discount applies only after robot 100. Each rival serves a separate market with the same demand ceiling. Unit-price comparisons do not guarantee equal coverage.',
  fixed:{limit:2000,reference:100,hours:3600,life:4,cost:35000,threshold:100,base:5000},
  presets:[['Lowest unit cost',{robots:900}],['Full demand',{robots:953}],['No discount',{discount:0}],['Lower demand',{demand:3300000}]],
  fields:[s('robots','Selected fleet',1,2000,1,1000),s('demand','Demand in hours / year',100000,7200000,10000,3430000),s('price','Hourly rental price',1,12,.1,5,usd),...funding,s('discount','Discount after 100 robots',0,.4,.01,.1,pct),s('shared','Annual shared overhead',0,500000,5000,150000,usd),s('team_cost','Cost per service team',0,200000,5000,75000,usd),s('team_size','Robots per team',25,250,5,100)],
  run:p=>{
   const points=[],r=scale(p,points),a=r.selected;
   const optimal=r.profitable_choice;
   const series=points.filter(([x])=>x>=Math.min(100,p.robots,r.minimum_hourly_cost.robots)&&x<=Math.min(p.limit,Math.max(1200,p.robots,(r.full_demand_minimum_cost?.robots??p.limit)+100)));
   return {r,metrics:[m('Selected cost / h',a.hourly_floor,dollars),m('Selected annual surplus',a.annual_surplus,usd),m('Utilisation',a.utilisation,pct),m('Best size for surplus',optimal?.robots,x=>x?number(x):'Stay out')],
    insight:'The 100-robot rival costs '+dollars(r.rival_reference.hourly_floor)+'/h. With '+number(p.robots)+' robots at the rival’s rate, the cost is '+dollars(r.rival_same_size.hourly_floor)+'/h.',
    line:{title:'Cost per billed hour (USD)',series:[['Fleet',series],['100-robot rival',[[series[0][0],r.rival_reference.hourly_floor],[series.at(-1)[0],r.rival_reference.hourly_floor]]]],marker:[p.robots,a.hourly_floor],xlabel:'Robots',yfmt:raw},
    table:{heads:['Objective','Robots','Unfilled hours'],rows:[['Minimum cost / h',r.minimum_hourly_cost],['Maximum surplus',optimal],['Full coverage',r.full_demand_minimum_cost]].map(([label,v])=>[label,number(v?.robots),number(v?.unserved_hours)])}};
  }
 },
 {
  title:'Hardware Deflation & Asset Obsolescence',file:'obsolescence.py',
  desc:'A cheaper, faster robot arrives before the old one pays for itself. When should the owner sell?',
  method:'A $35,000 robot works up to 48 months, billing 300 hours per month. Annual operating costs are $7,250 per machine. Rental prices follow a share of the proportional fall in cost per unit of work. Resale value declines linearly from the shock to zero at retirement. Contracts guarantee the original price and volume through the selected month. Net present value (NPV) discounts monthly cash flows back to purchase.',
  fixed:{cost:35000,fixed:7250,new_fixed:7250,hours:3600,life:4},
  presets:[['Unchanged',{new_cost:35000,productivity:1}],['Cheaper only',{productivity:1}],['Faster only',{new_cost:35000}],['Both changes',{}],['32-month contract',{locked:32}],['No resale',{resale:0}]],
  fields:[newCost,s('productivity','Successor output multiple',1,4,.1,2,x=>raw(x)+'×'),s('shock','Successor arrives after',0,48,1,18,mo),s('locked','Price guaranteed from purchase',0,48,1,0,mo),s('pass_through','Cost decline passed to customers',0,1,.05,1,pct),s('resale','Resale offer at arrival',0,20000,250,3500,usd),s('price','Original hourly price',1,15,.25,6,usd),rate('rate','Annual required return',.1)],
  run:p=>{
   const r=obsolescence(p),a=r.selected;
   return {r,metrics:[m('Best exit month',a.exit_month),m('Net present value',a.npv,usd),m('Net cash after purchase',a.net_cash,usd),m('Repriced revenue / h',r.repriced_hourly_rate,usd)],
    insight:a.exit_month===48?'Operate through month 48. The model finds no earlier sale with a higher present value.':(a.sale_proceeds?'Sell':'Retire')+' at month '+a.exit_month+'. This improves NPV by '+usd(r.exit_option_gain)+' compared with operating through month 48.',
    line:{title:'Outcome by contract length (thousand USD)',series:[['Net present value',r.contract_sweep.map(x=>[x.locked,x.npv/1000])],['Net cash',r.contract_sweep.map(x=>[x.locked,x.net_cash/1000])]],marker:[p.locked,a.npv/1000],xlabel:'Months of price protection',yfmt:x=>number(x,1)},
    table:{heads:['Contract test','Result'],rows:[['Shortest term to recover cost',mo(r.first_cash_recovery_lock)],['Shortest term to meet return',mo(r.first_hurdle_lock)],['NPV if held to retirement',usd(r.hold_npv)],['NPV without a shock',usd(r.baseline_npv)]]}};
  }
 }];
}
