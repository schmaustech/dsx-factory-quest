(function(root){
 'use strict';
 const pools=[{name:'Tier 1',idle:4,active:32,capacity:50,color:'#9de86a'},{name:'Tier 2',idle:3,active:23,capacity:30,color:'#70cddd'},{name:'Tier 3',idle:2,active:14,capacity:20,color:'#c1a2fa'}];
 const baseline=()=>({maxlps:false,cap:0,pause2:0,pause3:0,off2:false,off3:false});
 function calculate(plan){
  let capacity=0;
  const groups=pools.map((pool,i)=>{
   const off=i>0&&Boolean(plan['off'+(i+1)]);
   const deferred=i===0?0:Math.max(0,Math.min(100,Number(plan['pause'+(i+1)])||0))/100;
   const remaining=off?0:1-deferred;
   const cap=i===0?0:Math.max(0,Math.min(30,Number(plan.cap)||0))/100;
   const mw=off?0:pool.idle+pool.active*remaining*(plan.maxlps?.9:1)*(1-cap);
   const throughput=pool.capacity*remaining*(1-.8*cap);capacity+=throughput;
   return {...pool,mw,remaining,off,cap,throughput};
  });
  const it=groups.reduce((n,g)=>n+g.mw,0),cooling=14*(it/78)*(plan.maxlps?.72:1);
  return {groups,it,cooling,other:8,total:it+cooling+8,capacity};
 }
 function ledger(plan){
  const p=baseline();let previous=100;
  return [
   ['MaxLPS efficiency',()=>{p.maxlps=plan.maxlps;}],
   ['DPS eligible-group limits',()=>{p.cap=plan.cap;}],
   ['Scheduler deferral',()=>{p.pause2=plan.pause2;p.pause3=plan.pause3;}],
   ['NRO checkpoint + shutdown',()=>{p.off2=plan.off2;p.off3=plan.off3;}]
  ].map(([name,apply])=>{apply();const next=calculate(p).total,delta=previous-next;previous=next;return {name,delta};});
 }
 // Preserve Tier 2 before Tier 3; prefer lower-priority deferral and shutdown first.
 function suggest(target){
  let best=null;
  for(const maxlps of [false,true])for(const cap of [0,5,10,15,20,25,30])for(const pause2 of [0,25,50,75,100])for(const pause3 of [0,25,50,75,100])for(const off2 of [false,true])for(const off3 of [false,true]){
   if((off2&&pause2!==100)||(off3&&pause3!==100))continue;
   if((pause2>0&&pause3!==100)||(off2&&!off3))continue;
   const plan={maxlps,cap,pause2,pause3,off2,off3},result=calculate(plan);
   const feasible=result.total<=target-.15;
   const actions=Number(maxlps)+Number(cap>0)+Number(pause2>0)+Number(pause3>0)+Number(off2)+Number(off3);
   const score=feasible?1e9+result.groups[1].throughput*10000+result.capacity*100-actions-(target-result.total)*.01:-result.total*100+result.capacity*.01;
   if(!best||score>best.score)best={plan,result,score,feasible};
  }
  return best;
 }
 const api={baseline,calculate,ledger,suggest,pools};root.PowerModel=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
