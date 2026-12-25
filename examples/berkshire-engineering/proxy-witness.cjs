const fs=require('node:fs');
const crypto=require('node:crypto');
const tile=JSON.parse(fs.readFileSync(__dirname+'/sample/7_3.json'));
const elements={};
for(const row of tile.buildings){
 const id='cambridge-footprint-'+row.source_row;
 if(Object.hasOwn(elements,id)||row.parts.length!==1||row.parts[0].length!==1)throw Error('unsupported source');
 elements[id]={kind:'slab',id,version:0,authoredRev:{},outline:row.parts[0][0].map(([x,z])=>({x:x*1000,y:-z*1000})),partition:{level:'analysis-plane',discipline:'architectural',zone:'Z1'}};
}
console.log(crypto.createHash('sha256').update(JSON.stringify(elements)).digest('hex'));
