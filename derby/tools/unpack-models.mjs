import {mkdir,readdir,readFile,writeFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
const src=resolve('models-packed'),dest=resolve('public/models');
await mkdir(dest,{recursive:true});
const files=await readdir(src);
for(const file of files.filter(f=>f.endsWith('.glb.gz'))){
 const unpacked=gunzipSync(await readFile(resolve(src,file)));
 if(unpacked.subarray(0,4).toString()!=='glTF')throw new Error('Invalid model '+file);
 await writeFile(resolve(dest,file.slice(0,-3)),unpacked)
}
console.log('Unpacked',files.length,'offline 3D models');

await import('./rookies.mjs')
await import('./lod.mjs')
