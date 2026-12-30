// Rendert elke body één keer, elke hook apart, en de unieke geluidsmixen; join.sh plakt ze samen.
import {bundle} from '@remotion/bundler';import {selectComposition,renderMedia} from '@remotion/renderer';import fs from 'fs';
const exe='/opt/pw-browsers/'+process.env.HS; fs.mkdirSync('../r',{recursive:true});
const serveUrl=await bundle({entryPoint:process.cwd()+'/src/index.ts'});
const V=(id,out,frameRange)=>({id,out,frameRange,codec:'h264',crf:22,muted:true,pixelFormat:'yuv420p',jpegQuality:92});
const A=(id)=>({id,out:`${id}.wav`,codec:'wav'});
let q=[];for(const b of [1,2,3]){const k=b===3?528:516;q.push(V(`Body${b}-Hook1`,`body${b}a.mp4`,[96,k-1]),V(`Body${b}-Hook1`,`body${b}b.mp4`,[k,947]))}
for(const b of [1,2,3])for(const h of [1,2,3,4,5])q.push(V(`Body${b}-Hook${h}`,`hook${b}-${h}.mp4`,[0,95]));
for(const i of ['1-1','1-5','2-1','2-4','3-1','3-4'])q.push(A(`Body${i.replace('-','-Hook')}`));
const only=process.argv[2]; if(only)q=q.filter(x=>new RegExp(only).test(x.out));
q=q.filter(x=>!fs.existsSync('../r/'+x.out));
const t=Date.now();
await Promise.all([0,1].map(async()=>{let j;while((j=q.shift())){const {id,out,...o}=j;const composition=await selectComposition({serveUrl,id,browserExecutable:exe});
await renderMedia({composition,serveUrl,outputLocation:`../r/${out}`,browserExecutable:exe,concurrency:2,offthreadVideoCacheSizeInBytes:700e6,...o,outputLocation:`../r/tmp-${out}`});fs.renameSync(`../r/tmp-${out}`,`../r/${out}`);console.log(out,Math.round((Date.now()-t)/1000)+'s')}}));
console.log('DONE');process.exit(0)
