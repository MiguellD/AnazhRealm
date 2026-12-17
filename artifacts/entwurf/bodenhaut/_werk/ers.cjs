// node ers.cjs datei < paare.json   (paare: [[alt,neu],...]) — jede alte Zeichenfolge muss genau einmal vorkommen
const fs=require('fs');const f=process.argv[2];let s=fs.readFileSync(f,'utf8');
const P=JSON.parse(fs.readFileSync(0,'utf8'));let ok=true;
for(const [a,b] of P){const n=s.split(a).length-1;if(n!==1){console.log('FEHLT/MEHRFACH',n,JSON.stringify(a.slice(0,80)));ok=false;continue;}s=s.replace(a,()=>b);}
fs.writeFileSync(f,s);console.log(ok?'alle ersetzt':'teilweise');
