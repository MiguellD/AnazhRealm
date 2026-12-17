// node cdp.cjs eval "<js>" | shot <datei.png> [scale] | console | reload | goto <url>
const port=9333;
(async()=>{
  const list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const pg=list.find(t=>t.type==='page'&&t.url.includes('4731'))||list.find(t=>t.type==='page');
  const ws=new WebSocket(pg.webSocketDebuggerUrl);let id=0;const wait=new Map();const logs=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&wait.has(d.id)){wait.get(d.id)(d);wait.delete(d.id);}else if(d.method==='Runtime.consoleAPICalled'){logs.push(d.params.type+': '+d.params.args.map(a=>a.value??a.description).join(' '));}else if(d.method==='Runtime.exceptionThrown'){logs.push('EXC: '+JSON.stringify(d.params.exceptionDetails).slice(0,600));}};
  await new Promise(r=>ws.onopen=r);
  const send=(method,params={})=>new Promise(r=>{const i=++id;wait.set(i,r);ws.send(JSON.stringify({id:i,method,params}));});
  const [cmd,arg,arg2]=process.argv.slice(2);
  await send('Page.bringToFront');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
  if(cmd==='eval'){const r=await send('Runtime.evaluate',{expression:`(async()=>{${arg.includes('return')?arg:'return ('+arg+')'}})()`,awaitPromise:true,returnByValue:true,timeout:600000});
    console.log(JSON.stringify(r.result?.result?.value ?? r.result?.exceptionDetails ?? r, null, 1).slice(0,6000));}
  else if(cmd==='shot'){const r=await send('Page.captureScreenshot',{format:'jpeg',quality:85});require('fs').writeFileSync(arg,Buffer.from(r.result.data,'base64'));console.log('ok',arg);}
  else if(cmd==='console'){await send('Runtime.enable');await new Promise(r=>setTimeout(r,+arg||1500));console.log(logs.join('\n').slice(-5000));}
  else if(cmd==='reload'){await send('Page.reload',{ignoreCache:true});console.log('ok');}
  else if(cmd==='goto'){await send('Page.navigate',{url:arg});console.log('ok');}
  ws.close();process.exit(0);
})().catch(e=>{console.error('FEHLER',e.message);process.exit(1);});
