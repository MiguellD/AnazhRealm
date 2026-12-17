const src=require('fs').readFileSync(__dirname+'/sprung.cjs','utf8');
const png=new Function('require',src.slice(0,src.indexOf('const lin'))+'return png;')(require);
const P=png(process.argv[2]);
const at=(x,y)=>{const o=(y*P.w+x)*P.bpp;return [P.px[o],P.px[o+1],P.px[o+2]].join(',')};
for(const [x,y] of [[520,90],[600,120],[1020,400],[900,400],[880,400],[870,400],[860,400],[850,400],[820,400],[800,400],[760,400],[1020,300],[1000,250],[300,1000/4]]) console.log(x,y,at(x,y));
