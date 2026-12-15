const fs=require("fs"),path=require("path");const w0=process.argv[2];const s=fs.readFileSync(path.join(w0,"artifacts/entwurf/vulkanausbruch-b/index.html"),"utf8");
const {KERN,WELT}=new Function(s.slice(s.indexOf("// KERN-ANFANG"),s.indexOf("// WELT-ENDE")+12)+"\n;return {KERN,WELT};")();
require(path.join(w0,"samen-core.js"));const P=require(path.join(w0,"planet-core.js"));
const plan=P.planetPlan(globalThis.__samenCore.EINGANG,P.PLANET_ERDE),S=P.planetScheibe(plan,0);require(path.join(w0,"gelaende-core.js"));
const A=P.planetAnker(plan,0,globalThis.__gelaendeCore.ortGesetz());const L=[];P.planetVulkane(S,A.breite,A.laenge,20100,L);
const h=L.filter(v=>v.art===2).map(v=>{const p=WELT.bindung(Object.assign({},v,{g:9.81,regenMm:1500}));const d=WELT.KERN.derive(p);return {t:v.alterMa,D:-v.hoeheKm*1000,H:d.H,Hk:d.Hkern,S:p.weltSinkM,g:d.H-v.hoeheKm*1000*-1};});
const flach=h.filter(x=>x.H<300);console.log("Hotspots",h.length,"H<300:",flach.length, "gekappt:",h.filter(x=>x.H<x.Hk-1).length);
for(const x of flach.slice(0,6))console.log(JSON.stringify(Object.fromEntries(Object.entries(x).map(([k,v])=>[k,+v.toFixed(1)]))));
const alt=h.filter(x=>x.t>40&&x.D>0);console.log("alt >40 Ma unter Meer:",alt.length,"Gipfel unter Meer m (min/median/max):",(()=>{const g=alt.map(x=>x.H-x.D).sort((a,b)=>a-b);return [g[0],g[g.length>>1],g[g.length-1]].map(Math.round).join("/")})());