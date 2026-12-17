const fs=require('fs');const src=fs.readFileSync(__dirname+'/kern.js','utf8');
const K=new Function(src.slice(src.indexOf('// KERN-ANFANG'),src.indexOf('// KERN-ENDE'))+';return {EINSTELLUNG,feld,derive};')();
const dir=[-0.31,-0.95];const res=[];
for(let s=1;s<200;s++){const p={...K.EINSTELLUNG.p,saat:s};const f=(x,z)=>K.feld(p,x,z);
 const a=f(0,0); if(a.bewuchs>0.05) continue;
 let frei=0,riss=0,veg=0,seit=0;
 for(let q=0.3;q<=1.8;q+=0.3){const b=f(dir[0]*q,dir[1]*q);frei+=b.bewuchs<0.08;riss+=b.riss;}
 for(let q=2.4;q<=7;q+=0.4){veg+=f(dir[0]*q,dir[1]*q).bewuchs;}
 for(let q=0.8;q<=2.5;q+=0.4){seit+=f(dir[0]*q-dir[1]*0.9,dir[1]*q+dir[0]*0.9).bewuchs+f(dir[0]*q+dir[1]*1.2,dir[1]*q-dir[0]*1.2).bewuchs;}
 const d=K.derive(p);res.push([frei*2+riss+veg*0.5+seit*0.3, s, frei, riss.toFixed(2), veg.toFixed(1), seit.toFixed(1), d.tF.toFixed(2)]);}
res.sort((a,b)=>b[0]-a[0]);console.log(res.slice(0,10).map(r=>r.join(' ')).join('\n'));
