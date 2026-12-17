const fs=require('fs');const k=fs.readFileSync(__dirname+'/kern.js','utf8');const s=fs.readFileSync(__dirname+'/studio.html','utf8');
fs.writeFileSync(__dirname+'/../index.html',s.replace('/*KERN*/',()=>k));console.log('index.html',fs.statSync(__dirname+'/../index.html').size);
