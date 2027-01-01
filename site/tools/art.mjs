// Draws Grassfield's own artwork (ui/Grassfield/Ui/Artwork.js + tokens) as SVG files.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
const HERE=import.meta.dirname,R=(process.env.GRASSFIELD||path.join(HERE,'../../../grassfield'))+'/',O=path.join(HERE,'../assets');
const src=fs.readFileSync(R+'ui/Grassfield/Ui/Artwork.js','utf8').replace(/^\.(pragma|import).*$/gm,'').replace(/^const /gm,'var ');
const c={Math,parseInt,console};vm.createContext(c);vm.runInContext(src,c);
const t=JSON.parse(fs.readFileSync(R+'ui/tokens/tokens.json'));const T={};
for(const[k,v]of Object.entries(t.artwork))T['artwork'+k[0].toUpperCase()+k.slice(1)]=v&&v.value!==undefined?v.value:v;
T.wallpaperMovingCloudOpacityLight=.5;T.wallpaperMovingCloudOpacityDark=.3;
const W=1600,H=1000;
const sky=(p,id)=>`<linearGradient id="s${id}" x1="0" y1="0" x2="0" y2="1">${p.stops.map(s=>`<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('')}</linearGradient>`+(p.glow?`<radialGradient id="g${id}" gradientUnits="userSpaceOnUse" cx="${p.glow.x*W}" cy="${p.glow.y*H}" r="${p.glow.r*H}">${p.glow.alphas.map(a=>`<stop offset="${a[0]}" stop-color="${p.sun}" stop-opacity="${a[1]}"/>`).join('')}</radialGradient>`:'');
function make(a,v,id){const p=c.palette(T,a,v);let b='';
 if(p.phase==='night')b+=c.stars(7,c.starCount(W,H)).map(s=>`<circle cx="${(s.x*W).toFixed(1)}" cy="${(s.y*H).toFixed(1)}" r="${s.r.toFixed(2)}" fill="${p.sun}" opacity="${s.alpha.toFixed(2)}"/>`).join('');
 if(p.glow)b+=`<rect width="${W}" height="${H}" fill="url(#g${id})"/>`;
 if(a==='grassfield')b+=p.hills.map((h,i)=>`<path fill="${h}" d="${c.hillPath(i,W,H)}"/>`).join('');
 if(a==='meadow')b+=c.meadowBlades(11).map((l,i)=>`<path fill="${p.blades[i]}" fill-opacity="${p.bladeAlphas[i]}" d="${c.meadowPath(l,W,H)}"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs>${sky(p,id)}</defs><rect width="${W}" height="${H}" fill="url(#s${id})"/>${b}</svg>`}
for(const ph of['dawn','day','evening','night'])fs.writeFileSync(`${O}/art-${ph}.svg`,make('grassfield',ph+(ph==='evening'||ph==='night'?'.dark':'.light'),ph));
fs.writeFileSync(`${O}/art-meadow.svg`,make('meadow','light','ml'));fs.writeFileSync(`${O}/art-meadow-dark.svg`,make('meadow','dark','md'));
