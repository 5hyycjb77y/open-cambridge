// Auto starts high when possible. A sustained cost, not one loading spike,
// changes tiers. Explicit layer choices take precedence even on Light.
export const presets=[
  {label:'Light',maxWidth:1080,maxPixels:760000,ratio:1,reflection:0,post:false},
  {label:'Balanced',maxWidth:1680,maxPixels:1550000,ratio:1.25,reflection:784,post:false},
  {label:'High',maxWidth:2880,maxPixels:3960000,ratio:2,reflection:1560,post:true}
]
export function firstTier(memory,cores,floatBuffers){
 if(memory<=2||cores<=2)return 0
 return memory<=4||cores<=4||!floatBuffers?1:2
}
export function layers(tier,people,cars){
 return {people:people??(tier>0),cars:cars??(tier>0)}
}
export function sizeFor(w,h,tier,dpr){
 const p=presets[tier],k=Math.min(dpr,p.ratio,p.maxWidth/w,Math.sqrt(p.maxPixels/(w*h)))
 return [Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))]
}
export function sampler(){
 let batch=[],warm=5,fast=0,ceiling=2
 return (tier,ms)=>{
  if(!Number.isFinite(ms)||ms<1||ms>300||warm-->0)return tier
  batch.push(ms)
  if(batch.length<18)return tier
  const ordered=batch.sort((a,b)=>a-b),typical=ordered[9]
  batch=[]
  if(typical>43&&tier>0){
   warm=5;fast=0;ceiling=tier-1
   return tier-1
  }
  fast=typical<21?fast+1:0
  if(fast>=3&&tier<ceiling){fast=0;warm=5;return tier+1}
  return tier
 }
}
