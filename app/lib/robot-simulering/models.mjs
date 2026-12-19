export const sum = xs => xs.reduce((a,b)=>a+b,0);
export function unit({cost=35000,fixed=7250,price=6,hours=3600,life=4,fee=0}={}) {
 const revenue=price*hours, renewal=cost/life, platform_charge=fee*hours, operating_cash=revenue-fixed-platform_charge;
 return {revenue,renewal,platform_charge,operating_cash,surplus:operating_cash-renewal,break_even:hours?fee+(fixed+renewal)/hours:null};
}
export function software({hours=3600,assisted_hours=4200,price=6,fee=1,platform_cost=1800}={}) {
 const gross=(assisted_hours-hours)*price, charge=assisted_hours*fee;
 return {fleet_change:gross-charge,platform_surplus:charge-platform_cost,combined_change:gross-platform_cost,platform_min_fee:assisted_hours?platform_cost/assisted_hours:null,fleet_max_fee:assisted_hours?gross/assisted_hours:null};
}
export function market({bid=2000,switching=0,weight=.5,assisted_hours=4200,platform_cost=1800}={}) {
 const gross=(assisted_hours-3600)*6,rival=bid===0?Infinity:bid+switching,ceiling=Math.min(gross,rival),fallback=rival<gross?'rival':'unassisted',outside=Math.max(0,gross-ceiling);
 const deal=assisted_hours>0&&ceiling>=platform_cost,incumbent_profit=deal?weight*(ceiling-platform_cost):0, payment=deal?platform_cost+incumbent_profit:null;
 return {choice:deal?'incumbent':fallback,incumbent_payment:payment,incumbent_profit,fleet_change:deal?gross-payment:outside};
}
export function fleet({groups=100,outage=.1,obsolete=.05,loss=.5}={}) {
 let probability_of_shortfall=0,expected_gap_per_robot=0,comb=1;
 for(let k=0;k<=groups;k++){
  const p=comb*outage**k*(1-outage)**(groups-k);
  for(const [base,w] of [[5600,1-obsolete],[-3150,obsolete]]) {
   const s=base-21600*loss*k/groups;
   if(s < -1e-8){probability_of_shortfall+=p*w;expected_gap_per_robot-=p*w*s;}
  }
  comb*= (groups-k)/(k+1);
 }
 return {probability_of_shortfall:Math.min(1,probability_of_shortfall),expected_gap_per_robot,expected_surplus_per_robot:5600-21600*loss*outage-8750*obsolete};
}
export function capital({initial=0,saving=5000,income=25000,growth=.07,payout=.05,cutoff=180,horizon=1200}={}) {
 const target_capital=income*12/payout,r=(1+growth)**(1/12),points=[];let balance=initial,first=null,at=initial;
 for(let m=0;m<=horizon;m++){if(first===null&&balance>=target_capital*(1-1e-12))first=m;if(m===cutoff)at=balance;if(m<=cutoff&&(m%12===0||m===cutoff))points.push([m/12,balance]);balance=balance*r+saving;}
 const monthly_income_at_cutoff=at*payout/12;
 return {target_capital,first_month_if_saving_continues:first,capital_at_cutoff:at,monthly_income_at_cutoff,monthly_gap_at_cutoff:Math.max(0,income-monthly_income_at_cutoff),covered_at_cutoff:at>=target_capital*(1-1e-12),points};
}
export function transition({start=60,income=25000,growth=.07,payout=.05}={}) {
 const rows=[],profiles=[[0,1000],[0,5000],[50000,10000],[500000,15000],[1000000,20000]];
 for(const month of [start,start+60,start+120]) for(const [initial,saving] of profiles) rows.push(capital({initial,saving,income,growth,payout,cutoff:month,horizon:month}));
 const covered=rows.filter(x=>x.covered_at_cutoff).length,gap=sum(rows.map(x=>x.monthly_gap_at_cutoff));
 return {coverage_share:covered/15,mean_monthly_gap:gap/15,mean_gap_among_uncovered:covered===15?null:gap/(15-covered),covered,rows};
}
export function distribution(rows){
 const values=rows.flatMap(([n,v])=>Array(n).fill(v)).sort((a,b)=>a-b),n=values.length,total=sum(values);let accum=0,area=0,top=0,bottom=0;const lorenz=[[0,0]];
 for(let i=0;i<n;i++){const v=values[i];area+=2*accum+v;accum+=v;top+=Math.max(0,Math.min(1,i+1-.9*n))*v;bottom+=Math.max(0,Math.min(1,.5*n-i))*v;if(total)lorenz.push([(i+1)/n,accum/total]);}
 return {owner_share:values.filter(v=>v>0).length/n,gini:total?1-area/(n*total):null,top_10_share:total?top/total:null,bottom_50_share:total?bottom/total:null,median_sek:(values[Math.floor((n-1)/2)]+values[Math.floor(n/2)])/2,mean_sek:total/n,lorenz:total?lorenz:null};
}
export function wealth({month=180,growth=.07}={}) {
 const profiles=[[10,0,100],[80,100000,500],[10,200000,15900]];
 const project=equal=>distribution(profiles.map(([n,initial,saving])=>[n,capital({initial,saving:equal?2000:saving,growth,cutoff:month,horizon:month}).capital_at_cutoff]));
 return {initial:distribution(profiles.map(([n,v])=>[n,v])),equal:project(true),concentrated:project(false)};
}
export function demand({month=180,growth=.07,wages=3000000,shift=.2,wage_mpc=.9,lower_mpc=.9,top_mpc=.5,other=300000,price=100,price_ratio=1,elasticity=1,productivity=20}={}) {
 const shares=wealth({month,growth}),scenario=(s,d,r)=>{const consumption_at_base_price=(wages-d)*wage_mpc+d*(lower_mpc+s*(top_mpc-lower_mpc)),orders=consumption_at_base_price/price*r**(-elasticity)+other/price;return {consumption_at_base_price,orders,robot_hours:orders/productivity};};
 return {baseline:scenario(0,0,1),equal:scenario(shares.equal.top_10_share,wages*shift,price_ratio),concentrated:scenario(shares.concentrated.top_10_share,wages*shift,price_ratio)};
}
export function policy({budget=600000,months=120,growth=.03,lower_mpc=.9,top_mpc=.5,cash_share=.5,workers=20}={}) {
 const factor=capital({saving:1,growth,cutoff:months,horizon:months}).capital_at_cutoff,top=wealth().concentrated.top_10_share,groups=[[workers,lower_mpc,(1-top)/90],[90-workers,lower_mpc,(1-top)/90],[10,top_mpc,top/10]],out={};
 for(const name of ['private','employee','citizen_fund','basic_income','hybrid']){
  let spending=0,assets=0,workerAssets=0;
  groups.forEach(([n,m,s],i)=>{if(!n)return;let cash=0,e=0;if(name==='private')cash=budget*s;if(name==='employee'&&i===0)e=budget/workers;if(name==='citizen_fund')e=budget/100;if(name==='basic_income')cash=budget/100;if(name==='hybrid'){cash=budget*cash_share/100;e=budget*(1-cash_share)/100;}const a=(e+cash*(1-m))*factor;spending+=n*cash*m;assets+=n*a;if(i===0)workerAssets=a;});
  out[name]={monthly_consumption:spending,ending_assets:assets,worker_assets:workerAssets};
 }
 return out;
}
export function economy({years=30,adoption=.5,hardware_decline=.05,productivity_growth=.03,platform_fee=20,life=4,share_grant=0,cash_transfer=0,lower_mpc=.9,top_mpc=.5,cash_draw=.1,outage_year=0,outage_loss=.5}={}) {
 let hh=[30e6,10e6],past=[30e6,5e6],firm=10e6,robots=0,book=0,top=wealth().concentrated.top_10_share,records=[];
 for(let y=0;y<years;y++){
  const cost=350000*(1-hardware_decline)**y,prod=20*(1+productivity_growth)**y,planned=hh.map((c,i)=>Math.min(c,[lower_mpc,top_mpc][i]*past[i]+cash_draw*c)),d=sum(planned)/100,
    cap=robots*3600*prod*(y+1===outage_year?1-outage_loss:1),economic=(60+platform_fee+cost/(life*3600))/prod<50,
    ru=economic?Math.min(d,cap):0,lu=Math.min(d-ru,810000),sales=(ru+lu)*100,purchases=planned.map(v=>sum(planned)?sales*v/sum(planned):0),rh=ru/prod,wage=lu/5*250,service=rh*60,rent=rh*platform_fee,dep=book/life,surv=robots*(1-1/life),
    profit=sales-wage-service-rent-dep,before=firm+sales-wage-service-rent,target=(ru+lu)/(3600*prod),wanted=economic?adoption*Math.max(0,target-surv):0,
    investment=Math.min(Math.max(0,before),wanted*cost),dividends=Math.min(Math.max(0,before-investment),Math.max(0,profit));
  robots=surv+investment/cost;book=book-dep+investment;firm=before-investment-dividends;top*=1-share_grant;
  const transfer=cash_transfer*dividends,ld=(dividends-transfer)*(1-top)+.9*transfer;
  past=[wage+service+investment+ld,rent+dividends-ld];hh=hh.map((c,i)=>c-purchases[i]+past[i]);
  const equity=firm+book,stats=distribution([[90,(hh[0]+equity*(1-top))/90],[10,(hh[1]+equity*top)/10]]);
  records.push({year:y+1,sales,robot_hours:rh,production_wages:wage,lower_income:past[0],dividends,investment,software_rent:rent,installed_robots:robots,top_claim_share:top,household_wealth_gini:stats.gini,money_error:sum([...hh,firm])-50e6});
 }
 return records;
}
