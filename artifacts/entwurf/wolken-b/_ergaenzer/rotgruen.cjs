const src=require('fs').readFileSync(__dirname+'/sprung.cjs','utf8');
const png=new Function('require',src.slice(0,src.indexOf('const lin'))+'return png;')(require);
const P=png(process.argv[2]); let n=0,r=0,g=0,nb=0,rb=0;
for(let y=0;y<828;y++)for(let x=0;x<P.w;x++){const o=(y*P.w+x)*P.bpp,R=P.px[o],G=P.px[o+1],B=P.px[o+2];n++;const isR=R>200&&G<140&&B<140,isG=G>200&&R<140&&B<140;if(isR)r++;if(isG)g++;if(y>=340&&y<780){nb++;if(isR||isG)rb++;}}
console.log(`ueber Horizont: rot (5n) ${(100*r/n).toFixed(1)} %, gruen (2n dicht) ${(100*g/n).toFixed(1)} %; Band y 340-780: ${(100*rb/nb).toFixed(1)} %`);
