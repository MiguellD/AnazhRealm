const fs=require('fs');const src=fs.readFileSync(process.argv[2]||__dirname+'/kern.js','utf8');
const a=src.indexOf('// KERN-ANFANG'),b=src.indexOf('// KERN-ENDE');
const K=new Function(src.slice(a,b)+';return {PARAMETER,TYPEN,ANSICHTEN,EINSTELLUNG,derive,feld,build,lehren,profil,JAHR};')();
for(const [ty,tp] of Object.entries(K.TYPEN)){
  const p={...K.EINSTELLUNG.p,...tp}; const d=K.derive(p);
  const ea=K.EINSTELLUNG.auge; const t0=Date.now();
  const bau=K.build(p,{cx:ea[0],cy:ea[1]+K.feld(p,0,0).h,cz:ea[2],pix:0.00075});
  const ms=Date.now()-t0; const L=K.lehren(p);
  console.log(ty.padEnd(8),'ms',ms,'tris',bau.dreiecke,bau.schichten.map(s=>s.name+':'+Math.round(s.dreiecke/1000)+'k').join(' '),'| C',d.C.toFixed(2),'H',d.H.toFixed(2),'NPP',d.NPP.toFixed(0),'tF',d.tF.toFixed?.(2),'gruen',d.gruen.toFixed(2),'riss',d.rissAktiv.toFixed(2),'| lehren',L.filter(l=>l.ok).length+'/'+L.length, L.filter(l=>!l.ok).map(l=>l.name+'='+l.ist).join('; '));
}
const p=K.EINSTELLUNG.p; for(const [n,a] of Object.entries(K.ANSICHTEN)){const t0=Date.now();const b=K.build(p,{cx:a.auge[0],cy:a.auge[1],cz:a.auge[2],pix:0.00075});console.log('ansicht',n,Date.now()-t0,'ms',b.dreiecke);}
