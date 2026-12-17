s() { timeout 170 node cdp.cjs eval "const r=await schuss('$1',$2); return r.name+' '+r.ms+' '+r.gpu+' '+r.tris" ; }
timeout 30 node cdp.cjs eval "$(cat schuss.js)"
for a in "savanne|42.97" "steppe|42.55" "tundra|42.6" "wueste|42.2" "wiese|42.45"; do t=${a%|*}; j=${a#*|}; s typ-$t "{typ:'$t',jahre:$j,ansicht:'kniend',schnitt:false}"; done
s typ-asche "{typ:'asche',ansicht:'kniend',p:{saat:17},typLassen:true}"
s typ-mars "{typ:'mars',ansicht:'kniend',p:{saat:17},typLassen:true}"
for a in "a-1h|0.000114" "b-40tage|0.1095" "c-1jahr|1.97" "d-5jahre|5.45" "e-feuer|39.07" "f-regenzeit|42.45" "g-3000jahre|3000.97"; do n=${a%|*}; j=${a#*|}; s zeit-$n "{typ:'savanne',jahre:$j,ansicht:'stehend'}"; done
s nah-kniend "{typ:'savanne',jahre:42.97,ansicht:'kniend'}"
s nah-korn "{typ:'savanne',jahre:42.97,ansicht:'korn'}"
s ganz-ueberblick "{typ:'savanne',jahre:42.97,ansicht:'ueberblick',sonne:25}"
s ganz-horizont "{typ:'savanne',jahre:42.97,ansicht:'horizont'}"
s schnitt-savanne "{typ:'savanne',jahre:42.97,ansicht:'kniend',schnitt:true}"
s saat-andere "{typ:'savanne',jahre:42.97,p:{saat:4},typLassen:true,ansicht:'kniend',schnitt:false}"
timeout 170 node cdp.cjs eval "const a=studio.TYPEN.savanne,b=studio.TYPEN.steppe,o={};for(const k in a)o[k]=typeof a[k]==='number'?+((a[k]+b[k])/2).toFixed(2):a[k]; o.t=42.97*31557600; o.saat=17; const r=await schuss('zwischen-savanne-steppe',{p:o,ansicht:'kniend'}); return r.name+' '+r.ms+' '+r.gpu"
for v in kniend ueberblick horizont; do for z in "mittag|60" "daemmerung|-2" "nacht|-25"; do n=${z%|*}; e=${z#*|}; s auge-$v-$n "{typ:'savanne',jahre:42.97,ansicht:'$v',sonne:$e}"; done; done
