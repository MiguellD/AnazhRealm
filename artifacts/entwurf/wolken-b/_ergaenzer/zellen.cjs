const fs=require('fs');const h=fs.readFileSync(__dirname+'/../index.html','utf8');
const a=h.indexOf('// KERN-ANFANG'),b=h.indexOf('// WELT-ENDE');
const M=new Function(h.slice(a,b)+'\nreturn {KERN,WELT,derive,build};')();
const w={}; for(const g of M.WELT.GROESSEN) w[g.name]=g.wert;
const art=process.argv[2]; if(art){const i=['Cu','Cb','Ci','Cc','Cs','Ac','As','Ns','Sc','St'].indexOf(art); w.gattung=art; for(const g of M.WELT.GROESSEN) if(g.werte&&g.name!=='gattung'&&g.name!=='meer') w[g.name]=g.werte[i];}
const p=M.WELT.bindung(w),d=M.derive(p),B=M.build(p,[0,1.7,0],true);
console.log('LCL',d.LCL.toFixed(0),'lambda',d.lambda,'rasterN',d.rasterN,'tiefKonv',d.tiefKonv,'sigma',d.sigmaWasser.toFixed(3),'stratBed',d.stratBed,'S',d.stratBasis,d.stratTop,'t',p.t);
const z=B.zustand.zellen,n=d.rasterN;const st=[];for(let i=0;i<n*n;i++){const o=i*8;if(z[o+6]>0.001){st.push({x:z[o],y:z[o+1],ba:z[o+2],to:z[o+3],r:z[o+4],str:z[o+6]});}}
const dist=st.map(c=>({...c,d:Math.hypot(c.x,c.y)})).sort((u,v)=>u.d-v.d);
console.log('Zellen aktiv',st.length,'von',n*n);
for(const c of dist.slice(0,12)) console.log(`d ${(c.d/1000).toFixed(1)} km  Basis ${c.ba.toFixed(0)}  Top ${c.to.toFixed(0)}  Dicke ${(c.to-c.ba).toFixed(0)}  R ${c.r.toFixed(0)}  B.z ${c.str.toFixed(2)}  Breite/Dicke ${(2*c.r/(c.to-c.ba)).toFixed(1)}`);
const dk=st.map(c=>c.to-c.ba).sort((u,v)=>u-v);const q=(f)=>dk[Math.floor(f*(dk.length-1))].toFixed(0);
console.log('Dicke p10',q(0.1),'p25',q(0.25),'p50',q(0.5),'p75',q(0.75),'p90',q(0.9),' Anteil <200 m',(dk.filter(x=>x<200).length/dk.length*100).toFixed(0)+'%');
const rr=st.map(c=>c.r).sort((u,v)=>u-v);console.log('R p50',rr[rr.length>>1].toFixed(0));
