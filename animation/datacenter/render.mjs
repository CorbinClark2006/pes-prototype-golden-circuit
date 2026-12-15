import { chromium } from '../../journey/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../../',import.meta.url));
const output=path.join(root,'site/assets/animation');
const ffmpeg=process.env.FFMPEG_PATH || '/Users/corbinclark/Library/Python/3.14/lib/python/site-packages/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v9.0';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
let duration;
try {
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 await page.setContent(await readFile(new URL('./index.html',import.meta.url),'utf8'));
 duration=await page.evaluate(()=>window.filmDuration);
 const frames=duration*30;
 const encode=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','-','-an','-c:v','libx264','-preset','slow','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',path.join(output,'pes-datacenter-build.mp4')],{stdio:['pipe','inherit','inherit']});
 let firstFrame;
 for(let frame=0;frame<frames;frame++){
  await page.evaluate(t=>window.render(t),frame/30);
  const image=await page.screenshot({type:'png'});
  if(frame===0)firstFrame=image;
  if(frame===frames-1&&!image.equals(firstFrame))throw new Error('Loop endpoints differ');
  if(!encode.stdin.write(image))await once(encode.stdin,'drain');
  if(frame%120===0)console.log(`Rendered ${frame}/${frames}`);
 }
 encode.stdin.end();if((await once(encode,'close'))[0]!==0)throw new Error('MP4 encoding failed');
} finally {await browser.close()}
for(const args of [
 ['-i','pes-datacenter-build.mp4','-an','-c:v','libvpx-vp9','-crf','34','-b:v','0','-row-mt','1','pes-datacenter-build.webm'],
 ['-ss',String(duration-3),'-i','pes-datacenter-build.mp4','-frames:v','1','-q:v','2','pes-datacenter-build-poster.jpg']
]){const child=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{cwd:output,stdio:'inherit'});if((await once(child,'close'))[0]!==0)throw new Error('Encoding failed')}
console.log(`Completed ${duration}-second, 1920 × 1080, 30 fps film and poster.`);
