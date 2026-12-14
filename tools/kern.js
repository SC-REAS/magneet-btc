// Laadt de rekenkern (build/analyse) rechtstreeks uit index.html, zodat leer.js altijd met dezelfde formules rekent als de pagina.
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('\n');
const pick=re=>{const i=src.findIndex(l=>re.test(l));if(i<0)throw new Error('niet gevonden: '+re);return i};
const line=re=>src[pick(re)];
const block=(a,b)=>src.slice(pick(a),pick(b)).join('\n');
const code=[line(/^const pct=/),line(/^const ema=/),line(/^function rsi\(/),line(/^const Phi=/),line(/^const LEV=/),
 block(/^function build\(K\)/,/^const pal=/)].join('\n');
const fmt=n=>Math.round(n).toString(),kalib=x=>x;
module.exports=new Function('fmt','kalib',code+'\nreturn{build,analyse,pct,Phi};')(fmt,kalib);
