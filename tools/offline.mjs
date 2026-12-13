import {readFileSync as read,readdirSync,mkdirSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
const asUrl=name=>{
  const mime=name.endsWith('.svg')?'image/svg+xml':name.endsWith('.woff2')?'font/woff2':'image/webp'
  return 'data:'+mime+';base64,'+read('art/'+name).toString('base64')
}
const files=Object.fromEntries(readdirSync('art').filter(file=>file.endsWith('.webp')).map(file=>[file,asUrl(file)]))
const js=await build({entryPoints:['src/main.js'],define:{EMBEDDED:JSON.stringify(files)},bundle:true,format:'iife',write:false,minify:true,target:'es2020'})
const style=read('style.css','utf8').replace(/url\(art\/([\w.-]+)\)/g,(_,name)=>'url('+asUrl(name)+')')
const html=read('index.html','utf8')
  .replace(/<link rel="preload".*\n/g,'')
  .replace('art/seal.svg',asUrl('seal.svg'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+style+'</style>')
  .replace('<script type="module" src="src/main.js"></script>',()=>'<script>'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script><script type="text/plain" id="font-credit">'+read('art/MaShanZheng-OFL.txt','utf8')+'</script>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',html)
console.log('dist/index.html',Buffer.byteLength(html),'bytes')
