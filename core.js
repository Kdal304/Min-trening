const E=(n,k,a,b,t)=>({n,k,a,b,t});
const bike=E('Sykling tur-retur',0,0,0,'check');
const plan=[[ ],[bike,E('Skulderpress',2,6,10,'bar'),E('Roing med stang',2,8,12,'bar')],[bike,E('Styrke-HIIT',0,0,0,'check')],[bike,E('Skrå benkpress',2,8,12,'bar'),E('Sidehev',2,12,25,'db')],[bike,E('Utholdenhets-HIIT',0,0,0,'check')],[bike,E('Bicepscurl',2,8,12,'bar'),E('Omvendt flyes',2,12,25,'db')],[E('Knebøy',3,5,8,'bar'),E('Benkpress',3,5,8,'bar'),E('Rumensk markløft',3,6,10,'bar'),E('Pull-ups',3,5,10,'bw'),E('Sidehev',3,12,25,'db')]];
const names=['Søndag','Mandag','Tirsdag','Onsdag','Torsdag','Fredag','Lørdag'];
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const shift=(d,n)=>{let x=new Date(d);x.setDate(x.getDate()+n);return x};
const week=d=>key(shift(d,-((d.getDay()+6)%7)));
function items(d){if(s.sessions?.[key(d)])return s.sessions[key(d)];let i=d.getDay();if(s.moves[week(d)]&&(i===0||i===6))i=i===0?6:0;return s.plan[i]}
function done(d,e){return !!s.days[key(d)]?.[e.n]}
function last(e,d){return (s.logs[e.n]||[]).filter(x=>x.date<key(d)).sort((a,b)=>b.date.localeCompare(a.date))[0]}
function recommendation(e,d){
 let l=last(e,d), o=s.overrides[key(d)]?.[e.n], step=s.limits[e.n]?.step??s.steps[e.t]??(e.t==='bar'?2.5:0), cap=s.limits[e.n]?.max??Infinity;
 let kg=o??l?.weight??s.start[e.n]??(e.t==='bw'?0:null), reps=Array(e.k).fill(e.a);
 if(!l||kg!==l.weight)return {kg,reps};
 let prior=l.goals??l.reps, same=l.reps.length===e.k;
 reps=Array.from({length:e.k},(_,i)=>Math.max(e.a,Math.min(e.b,prior[i]??prior[prior.length-1]??e.a)));
 let good=!l.mixed && l.reps.every((r,i)=>r>=(prior[i]??e.a)) && (l.sets?l.sets.every(x=>x.rir===null||x.rir>=1):l.rir>=1);
 if(!good){let failures=(s.logs[e.n]||[]).filter(x=>x.date<key(d)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2);if(o===undefined&&step>0&&failures.length===2&&failures.every(x=>x.weight===kg&&x.reps.some(r=>r<e.a))&&kg-step>=(e.t==='bw'?0:0.01))return {kg:Math.round((kg-step)*100)/100,reps:Array(e.k).fill(e.a)};return {kg,reps};}
 reps=Array.from({length:e.k},(_,i)=>Math.max(e.a,Math.min(e.b,l.reps[i]??Math.min(...l.reps))));
 if(same&&reps.every(r=>r>=e.b)&&step>0&&kg+step<=cap&&o===undefined)return {kg:Math.round((kg+step)*100)/100,reps:Array(e.k).fill(e.a)};
 let i=reps.findIndex(r=>r<e.b);if(i>=0)reps[i]++;return {kg,reps};
}
function locked(e,d){return s.goals[key(d)]?.[e.n]??recommendation(e,d)}
function lock(e,d){s.goals[key(d)]??={};return s.goals[key(d)][e.n]??=(recommendation(e,d))}
function rec(e,d){return locked(e,d).kg}
function weight(e,d){if(!e.k)return '';let r=rec(e,d);return r===null?'Startvekt':e.t==='bw'&&r===0?'Kroppsvekt':`${r} kg${e.t==='db'?'/hånd':''}`}

