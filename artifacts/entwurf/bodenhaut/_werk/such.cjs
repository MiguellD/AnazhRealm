const fs=require('fs');const src=fs.readFileSync(__dirname+'/kern.js','utf8');
const K=new Function(src.slice(src.indexOf('// KERN-ANFANG'),src.indexOf('// KERN-ENDE'))+';return {EINSTELLUNG,feld,derive};')();
const p=K.EINSTELLUNG.p;const f=(x,z)=>K.feld(p,x,z);
const dir=[-0.31,-0.95];const res=[];
for(let x=-30;x<=30;x+=0.5)for(let z=-30;z<=30;z+=0.5){
 const a=f(x,z); if(a.bewuchs>0.05||a.riss<0.35) continue;
 // vorne 0.4–1.5 m frei mit Rissen, 2.5–5 m Bewuchs
 let frei=0,riss=0,veg=0;
 for(let s=0.4;s<=1.6;s+=0.3){const b=f(x+dir[0]*s,z+dir[1]*s);frei+=b.bewuchs<0.1;riss+=+b.riss;}riss=+riss;
 for(let s=2.5;s<=6;s+=0.5){veg+=f(x+dir[0]*s,z+dir[1]*s).bewuchs;}
 res.push([frei*2+riss+veg*0.6,x,z,frei,riss,veg.toFixed(2)]);
}
res.sort((a,b)=>b[0]-a[0]);console.log(res.slice(0,8).map(r=>r.join(' ')).join('\n'));
