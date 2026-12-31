// Inventory receipts are descriptive, never inputs to the horizontal line verdict.
const sha='f7b24e75c48670e9d82a8cf1d398cb1fc05a308cfcafe22c40cc757063cfd98c';
const samePoint=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===2&&b.length===2&&a.every((v,i)=>Number.isFinite(v)&&v===b[i]);
const keys=['SW_WIDTH','TOTAL_RAMP','OPENING_WI','LIP','SLOPE_COMP','MATERIAL_T','CONDITION','PUDDLING','RAMP_LINE_','CONTRACT','DATE','GLOBALID'];
export function inventoryRows(pilot,inventory){
 if(inventory?.schema!=='cambridge-ramp-inventory/1'||inventory.archiveSha256!==sha||inventory.sourceCommit!==pilot.sourceCommit||!samePoint(inventory.originUSSurveyFt,pilot.originUSSurveyFt)||!Array.isArray(inventory.records)||inventory.records.length!==2)return [];
 const rows=inventory.records;
 if(new Set(rows.map(r=>r?.id)).size!==2)return [];
 if(!rows.every(r=>{
  const p=pilot.ramps.filter(p=>p.id===r?.id&&p.end);
  return p.length===1&&samePoint(r.pilotPointM,p[0].point)&&r.end===p[0].end&&r.distanceM===p[0].distanceM&&Number.isFinite(r.pointDifferenceM)&&r.pointDifferenceM>=0&&r.pointDifferenceM<=Math.sqrt(2)*(0.05*1200/3937+0.0005)&&keys.every(k=>typeof r.raw?.[k]==='string');
 }))return [];
 return rows.map(r=>({id:r.id,end:r.end,distanceM:r.distanceM,pointDifferenceM:r.pointDifferenceM,raw:{...r.raw}}));
}
// One sentence on how the other records under the same contract read, or null when the counts can't be trusted.
export function contractNote(inventory){
 const c=inventory?.sameContract, n=[c?.records,c?.sameAnswers,c?.withAnyDimension], rows=inventory?.records;
 // The selected rows are part of the contract population. The inference is only
 // offered for unanimous peer answers with at least one blank-sized record.
 if(!n.every(v=>Number.isSafeInteger(v)&&v>=0)||!Array.isArray(rows)||!rows.length||
    typeof c.contract!=='string'||!c.contract.trim()||c.records<=rows.length||
    !Number.isSafeInteger(inventory.sourceRowCount)||c.records>inventory.sourceRowCount||
    c.sameAnswers!==c.records||c.withAnyDimension>=c.records||
    !rows.every(r=>r?.raw?.CONTRACT===c.contract&&r.raw.SLOPE_COMP==='YES'&&['CONDITION','PUDDLING'].every(k=>r.raw[k]&&r.raw[k]===rows[0].raw[k])))return null;
 const selectedSized=rows.filter(r=>['SW_WIDTH','TOTAL_RAMP','OPENING_WI','LIP'].some(k=>rawDimension(r.raw[k])!=='Unknown')).length;
 if(c.withAnyDimension<selectedSized||c.withAnyDimension>c.records-(rows.length-selectedSized))return null;
 const {SLOPE_COMP,CONDITION,PUDDLING}=inventory.records[0].raw;
 return `The City lists ${c.records} ramps under “${c.contract}”. All of them say SLOPE_COMP ${SLOPE_COMP}, CONDITION ${CONDITION} and PUDDLING ${PUDDLING}, and ${c.records-c.withAnyDimension} have no sizes at all. That makes the YES weak evidence about this corner.`;
}
export function rawDimension(value){
 // Units are not specified in the dictionary, and zero is not a width measurement.
 return typeof value==='string'&&value.trim()&&Number.isFinite(Number(value))&&Number(value)>0?value+' (raw; unit undocumented)':'Unknown';
}
