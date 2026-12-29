// Servidor local que imita a GitHub Pages (HTTP/2, gzip, max-age=600 y subdirectorio /BTMM_DantaGame1/)
// y arranque de Chromium para las mediciones y las pruebas de navegador de Explora.
import http2 from 'node:http2';
import {X509Certificate,createHash} from 'node:crypto';
import {readFileSync,statSync,mkdtempSync,rmSync} from 'node:fs';
import {join,extname,resolve,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {loadChromium} from './load-playwright.mjs';

export const PREFIJO='/BTMM_DantaGame1/';
const TIPOS={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
 '.svg':'image/svg+xml','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.webp':'image/webp',
 '.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.mp3':'audio/mpeg','.md':'text/markdown; charset=utf-8'};
const COMPRIMIBLES=new Set(['.html','.js','.css','.svg','.json','.txt','.md']);

let tls;
function certificado(){
 if(tls)return tls;
 const tmp=mkdtempSync(join(tmpdir(),'explora-tls-'));
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',join(tmp,'k.pem'),'-out',join(tmp,'c.pem'),
  '-days','2','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost,IP:127.0.0.1'],{stdio:'ignore'});
 tls={key:readFileSync(join(tmp,'k.pem')),cert:readFileSync(join(tmp,'c.pem'))};
 rmSync(tmp,{recursive:true});
 return tls
}

export async function servir(raiz){
 const dir=resolve(raiz),tls=certificado();
 const cache=new Map();
 const servidor=http2.createSecureServer({...tls,allowHTTP1:true},(req,res)=>{
  let ruta=decodeURIComponent(new URL(req.url,'https://localhost').pathname);
  if(!ruta.startsWith(PREFIJO)){res.statusCode=404;return res.end()}
  ruta=ruta.slice(PREFIJO.length);
  if(!ruta||ruta.endsWith('/'))ruta+='index.html';
  const archivo=join(dir,ruta);
  if(!archivo.startsWith(dir+sep)){res.statusCode=403;return res.end()}
  let r=cache.get(archivo);
  if(!r){
   try{if(!statSync(archivo).isFile())throw Error()}catch{res.statusCode=404;return res.end()}
   const ext=extname(archivo),cuerpo=readFileSync(archivo),gzip=COMPRIMIBLES.has(ext);
   r={tipo:TIPOS[ext]||'application/octet-stream',gzip,cuerpo:gzip?gzipSync(cuerpo,{level:9}):cuerpo};
   cache.set(archivo,r)
  }
  const cab={'content-type':r.tipo,'cache-control':'max-age=600','content-length':r.cuerpo.length,etag:'"'+r.cuerpo.length+'"'};
  if(r.gzip)cab['content-encoding']='gzip';
  res.writeHead(200,cab);res.end(r.cuerpo)
 });
 const sesiones=new Set();
 servidor.on('session',s=>{sesiones.add(s);s.on('close',()=>sesiones.delete(s))});
 await new Promise(ok=>servidor.listen(0,'127.0.0.1',ok));
 return {url:'https://127.0.0.1:'+servidor.address().port+PREFIJO,
  cerrar:()=>new Promise(ok=>{for(const s of sesiones)s.destroy();servidor.close(ok)})}
}

export async function navegador(args=[]){
 const chromium=await loadChromium();
 // Confiar en la clave del certificado local: ignorar los errores en general apaga la caché HTTP de Chromium.
 const spki=new X509Certificate(certificado().cert).publicKey.export({type:'spki',format:'der'});
 const huella=createHash('sha256').update(spki).digest('base64');
 return chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--ignore-certificate-errors-spki-list='+huella,'--mute-audio',...args]})
}

// Perfil emulado de un Android de gama media. No es un dispositivo físico.
export const PERFIL={viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,
 userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36'};
