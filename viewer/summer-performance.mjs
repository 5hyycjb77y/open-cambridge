// Watch contiguous *rendered* frames. Walk deliberately sleeps between
// ambient updates, which must never look like a slow GPU. One sample window
// can reduce quality. Recovery requires three successive fast windows.
export function performanceBudget(mode="auto") {
  let tier=mode==="light"?0:mode==="full"?2:1;
  let reduced=false;
  let count=0, slow=0, fast=0, wins=0, prior;
  function reset() {
    prior=undefined;
    count=slow=fast=0;
  }
  return {
    get tier(){ return tier; },
    ratio(width,height,dpr) {
      const compact=width<700;
      // High keeps its scene, reflections and detailed materials. Limit
      // oversampling on Retina and 4K displays before trading any detail.
      const pixels=(compact?[.48,.92,reduced?1.05:1.65]:[1.1,2.1,reduced?1.84:2.65])[tier]*1e6;
      return Math.min(dpr, (compact?[1,1.45,2]:[1,1.55,2])[tier],
        Math.max(.55,Math.sqrt(pixels/Math.max(1,width*height))));
    },
    sample(time,active) {
      if(mode!=="auto" && mode!=="full")return false;
      if(!active){reset();return false;}
      const dt=time-prior;
      prior=time;
      if(!(dt>0&&dt<220))return false;
      slow+=+(dt>32);
      fast+=+(dt<19);
      if(++count<60)return false;
      if(mode==="full"){
        const before=reduced;
        if(slow>=22){reduced=true;wins=0;}
        else if(reduced && fast>=52){
          if(++wins>=3){reduced=false;wins=0;}
        }else wins=0;
        reset();
        return before!==reduced;
      }
      const old=tier;
      if(slow>=22) {
        tier=0;
        wins=0;
      }else if(fast>=52&&tier===0){
        if(++wins>=3){tier=1;wins=0;}
      }else wins=0;
      reset();
      return tier!==old;
    },
  };
}
