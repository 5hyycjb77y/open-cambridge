const {chromium}=require(process.env.PW||'playwright-core'),fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{once}=require('events')
const root=process.env.OC,viewer=path.join(root,'viewer'),esbuild=require(viewer+'/node_modules/esbuild')
const film=process.argv.includes('film'),style=process.env.LIGHT||'springAfterRain',w=+(process.env.W||(film?'1920':'960'))
const edit=(s,from,to)=>{if(!s.includes(from))throw Error('no anchor '+from.slice(0,60));return s.replace(from,to)}
const load=s=>fs.readFileSync(path.join(viewer,s),'utf8')
async function bundle(){
 let a=load('walk.js')
 a=edit(a,'canvas, antialias: true','canvas, preserveDrawingBuffer: true, antialias: true')
 a=edit(a,'[x, y] = blockCenter(s);','[x, y] = [6030,-2480];')
 a=edit(a,'near(b.box, x, y, 760)','near(b.box, x, y, 1210)')
 a=edit(a,'485, finishGlass','1000, finishGlass')
 a=edit(a,'< 650 ? 50 : 85','< 650 ? 190 : 315')
 a=edit(a,'Math.abs(p[0] - 10 * x) < 3300 && Math.abs(p[1] - 10 * y) < 3300','Math.abs(p[0] - 10 * x) < 8200 && Math.abs(p[1] - 10 * y) < 9700')
 a=edit(a,'const distance = (a) => (a[0] / 10 - x) ** 2 + (a[1] / 10 - y) ** 2;', 'const distance = a=>Math.min(...Array.from({length:22},(_,i)=>{const t=i/21;let u=5617+407*Math.min(t*1.33,1)+405*Math.max(0,t*4-3),v=-3018+977*Math.min(t*1.33,1)-60*Math.max(0,t*4-3);return (a[0]/10-u)**2+(a[1]/10-v)**2}));')
 a=edit(a,'1024 : 2048','1024 : 4096')
 a=edit(a,'clock.start();\n  frame();','state.roof=false;focusB=null;selected=-1;applyLighting();cam.fov=59;cam.updateProjectionMatrix();\n  window.recordReady=true;')
 a+=fs.readFileSync('parish.js','utf8')+'\n'+fs.readFileSync('route.js','utf8')
 const r=await esbuild.build({stdin:{contents:a,resolveDir:viewer},write:false,minify:true,platform:'browser',format:'iife',bundle:true,plugins:[{name:'corridor-cache',setup(build){
  build.onLoad({filter:/\/(ground|houses|surfaces)\.js$/},args=>{
   let code=fs.readFileSync(args.path,'utf8')
   if(args.path.endsWith('/ground.js'))code=code.replace('radius = 690','radius = 1190').replace('a = 925','a = 1640')
   if(args.path.endsWith('/surfaces.js'))code=code.replace('const size = 640','const size = 1850').replaceAll('330','932')
   if(args.path.endsWith('/houses.js'))code=code.replace(/const distance = Math.hypot\([\s\S]*?\n    \);/, 'const distance = Math.min(...Array.from({length:25},(_,i)=>{let t=i/24,u=5617+407*Math.min(t*1.33,1)+405*Math.max(0,t*4-3),v=-3018+977*Math.min(t*1.33,1)-60*Math.max(0,t*4-3);return Math.hypot(Math.max(b.box[0]-u,u-b.box[2],0),Math.max(b.box[1]-v,v-b.box[3],0))}));')
   if(args.path.endsWith('/houses.js'))code=code.replace('if (skip.has(b[0])) continue;', 'if (row===6492&&official){window.parish(T,group,official);continue} if (skip.has(b[0])) continue;')
   return {contents:code,loader:'js'}
  })
 }}]});return r.outputFiles[0].text
}
;(async()=>{
 const code=await bundle(),browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal','--disable-background-timer-throttling']})
 try{
  const p=await browser.newPage({viewport:{width:w,height:w*9/16}})
  p.on('pageerror',e=>console.log('error',e.stack.slice(0,210)))
  p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,200))})
  p.on('response',r=>{if(r.status()>=400)console.log('response',r.status(),r.url().slice(0,160))})
  await p.route('**/walk/app.js*',route=>route.fulfill({contentType:'application/javascript',body:code}))
  await p.goto('http://127.0.0.1:8876/walk.html?light='+style+'&pace=4#F_766674_2959955',{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>window.recordReady,null,{timeout:60000})
  const info=await p.evaluate(()=>recording())
  fs.writeFileSync('route.json',JSON.stringify(info,null,2));console.log(JSON.stringify(info))
  async function frame(sec){return Buffer.from(await p.evaluate(([t,b])=>cameraFrame(t,b),[sec,film]),'base64')}
  if(!film){for(const [i,t] of [0,5,12,18,22,info.turnAt-.75,info.turnAt,info.turnAt+.75,30,33,35,info.total].entries())fs.writeFileSync(style+i+'.jpg',await frame(t));return}
  const n=Math.ceil((info.total+1.25)*30);console.log(n,'frames')
  const enc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','pipe:0','-vf','scale=1920:1080:flags=lanczos:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-an','-c:v','libx264','-preset','veryfast','-crf','13','-threads','5','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','walk4.mp4'],{stdio:['pipe','ignore','inherit']})
  const done=once(enc,'exit')
  for(let j=0;j<n;j++){
   if(!enc.stdin.write(await frame(j/30)))await once(enc.stdin,'drain')
   if(j%100===0)console.log(j,Date.now())
  }
  enc.stdin.end();const [rc]=await done;if(rc)throw Error('FFmpeg '+rc)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,340));process.exitCode=1})
