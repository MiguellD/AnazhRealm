const root = process.cwd(); const vm=require("vm");
const WO = require(root + "/scripts/lib/welt-orte.cjs");
const st = require(root + "/scripts/lib/stamm.cjs");
const w0 = WO.wirtAmGesetz(root, true); const A = w0.constructor;
const [cx,cz,R,step] = JSON.parse(process.argv[2]||"[-215.7,10555.3,1500,25]");
const w = w0.wasserUm(cx,cz,R+400);
const {ctx} = st.ladeKlasse(root);
const phyto = ctx.__phytoCore, zeile = ctx.__terrainCore.PORTAL_RENDER_CONFIG.placement.boden.schilf;
const pre = ctx.__terrainCore.PHYTO_PRESETS.schilf; ctx.lerp = (a,b,t)=>a+(b-a)*t;
const hoch = ctx.deriveParamsWaldboden(pre, pre.s, ()=>0.5, ()=>1, ()=>0).hoehe * (zeile.skala[0]+zeile.skala[1])/2;
console.log("Schilf-Höhe (Mittel)", hoch.toFixed(3));
const V=(px,pz)=>w._voxelSurfaceY(px,pz); const K=A.NAH_STREU.kachel; const sea=w.state.waterLevel;
const g=(px,pz)=>{const y=V(px,pz);const uf={see:0,fluss:null,ufer:0};w._waterLevelAt(px,pz,uf);
 if(w._pfadFeldAt(px,pz,y)>0.5||w._ackerGrund(px,pz)) return 0;
 if(!w._wildnisTraegt((Math.floor(px/K)+.5)*K,(Math.floor(pz/K)+.5)*K)) return 0;
 return w._nahStreuBodenGewicht(phyto,zeile,{hang:w._slopeAt(px,pz,V),ufer:y-w._koerperWasser(px,pz,y)},uf,y);};
const out=[]; let n=0;
for(let x=cx-R;x<=cx+R;x+=step) for(let z=cz-R;z<=cz+R;z+=step){
  const h=V(x,z); if(!(h-sea>0.15 && h-sea<6)) continue; if(w._nassAt(x,z)) continue; if (g(x,z)>0) continue; n++;
  for(let k=0;k<16;k++){ const a=k*Math.PI/8, ux=Math.cos(a), uz=Math.sin(a);
    let d=null; for(let s=1;s<=170;s+=1) if(w._nassAt(x+ux*s,z+uz*s)){d=s;break;}
    if(d===null) continue;
    const wx=x+ux*d, wz=z+uz*d; const sp=w._koerperWasser(wx,wz,V(wx,wz)); if(Math.abs(sp-sea)>0.01) continue;
    const hang=Math.atan((h-sp)/d)*180/Math.PI; if(hang>2) continue;
    const auge=h+1.7; const tops=[]; let N=0;
    for(let s=0;s<=d+60;s+=0.5){ const px=x+ux*s,pz=z+uz*s; const gg=g(px,pz); N+=zeile.dichte*0.01*gg*0.5; if(gg>=0.5) tops.push([s,V(px,pz)+hoch]); }
    let seeAb=null; for(let t=d;t<=400;t+=1){ const px=x+ux*t,pz=z+uz*t; if(!w._nassAt(px,pz)) continue; const zz=sp;
       let frei=true; for(const [s,top] of tops){ if(s>=t) break; if(top > auge-(auge-zz)*s/t){frei=false;break;} } if(frei){seeAb=t;break;} }
    if(seeAb===null) continue;
    out.push({x,z,blick:[+(x+ux*200).toFixed(1),+(z+uz*200).toFixed(1)],ueber:+(h-sea).toFixed(2),d,hang:+hang.toFixed(2),N:+N.toFixed(1),seeAb,winkel:+(Math.atan((auge-sp)/seeAb)*180/Math.PI).toFixed(2)});
  }}
out.sort((a,b)=>b.winkel-a.winkel);
console.log("Land-Punkte",n,"Linien",out.length); console.log(out.slice(0,15).map(o=>JSON.stringify(o)).join("\n"));
