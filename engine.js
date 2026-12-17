(function(root){
'use strict';
function shuffle(items,rng=Math.random){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
class Game{
 constructor(content){this.content=content;this.mode='build';this.budget=75;this.reset();}
 reset(){this.phase='ready';this.deck=[];this.index=0;this.step=0;this.elapsed=0;this.selected=null;this.score=0;this.streak=0;this.wrong=0;this.caseWrong=0;this.correctMoves=0;this.timedOut=0;this.results=[];this.installed=new Set();this.hinted=false;this.feedback=null;this.tray=[];}
 start(mode=this.mode,rng=Math.random){this.reset();this.mode=mode;this.rng=rng;if(mode==='build')this.deck=this.content.campaign.slice();else{const pool=shuffle([...this.content.incidents,...this.content.campaign.filter(c=>['WORKLOADS','OBSERVE','RESILIENCE','VALIDATE','RECOVER','OPTIMIZE','COOLING'].includes(c.phase))],rng);const anchors=['COOLING','OPTIMIZE','RESILIENCE'].map(phase=>pool.find(c=>c.phase===phase)).filter(Boolean);this.deck=shuffle([...anchors,...pool.filter(c=>!anchors.includes(c)).slice(0,10-anchors.length)],rng);}if(mode==='random')for(const c of this.content.campaign)for(const step of c.steps)this.installed.add(step.component+'@'+step.zone);this.begin();}
 current(){return this.deck[this.index]||null;}
 expected(){return this.current()?.steps[this.step]||null;}
 begin(){if(this.index>=this.deck.length){this.phase='complete';this.selected=null;return;}this.phase='playing';this.step=0;this.elapsed=0;this.caseWrong=0;this.hinted=false;this.feedback=null;this.selected=null;const needed=this.current().steps.map(s=>s.component);const unique=[...new Set(needed)];const rest=shuffle(this.content.catalog.filter(c=>!unique.includes(c.id)),this.rng).slice(0,8-unique.length).map(c=>c.id);this.tray=shuffle([...unique,...rest],this.rng);}
 tick(seconds){if(this.phase!=='playing')return null;const previous=this.elapsed;this.elapsed+=Math.max(0,seconds);if(this.elapsed>=this.budget){this.elapsed=Math.max(previous,this.budget);this.finish(false,'timeout');return 'timeout';}return null;}
 setBudget(seconds){this.budget=Math.max(15,Math.min(180,Number(seconds)||75));return this.tick(0);}
 remaining(){return Math.max(0,this.budget-this.elapsed);}
 select(id){if(this.phase==='playing'&&this.tray.includes(id)){this.selected=id;return true;}return false;}
 place(zone){if(this.phase!=='playing'||!this.selected)return {kind:'inactive'};const expected=this.expected();if(this.selected!==expected.component||zone!==expected.zone){this.wrong++;this.caseWrong++;return {kind:this.selected===expected.component?'zone':'component'};}this.installed.add(this.selected+'@'+zone);this.correctMoves++;this.step++;this.selected=null;if(this.step===this.current().steps.length){this.finish(true);return {kind:'success'};}return {kind:'step'};}
 hint(){if(this.phase!=='playing')return false;this.hinted=true;return true;}
 finish(success,reason=null){const c=this.current();const points=success?Math.max(0,100+Math.round(50*this.remaining()/this.budget)-this.caseWrong*10-(this.hinted?20:0)):0;this.score+=points;this.streak=success?this.streak+1:0;if(!success)this.timedOut++;this.results.push({id:c.id,title:c.title,success,points,elapsed:this.elapsed,wrong:this.caseWrong,hinted:this.hinted,reason});this.phase='feedback';this.feedback={success,points,reason};this.selected=null;}
 next(){if(this.phase!=='feedback')return;for(const step of this.current().steps)this.installed.add(step.component+'@'+step.zone);this.index++;this.begin();}
 togglePause(){if(this.phase==='playing')this.phase='paused';else if(this.phase==='paused')this.phase='playing';}
}
const api={Game,shuffle};root.FactoryEngine=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
