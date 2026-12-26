// 还原像素网格 -> 去背景 -> 限色
const p=require("./png.js");
module.exports=(f,{s=6.46,ox=1.97,oy=.4,K=28,pal}={})=>{const m=p.read(f),w=Math.floor((m.w-ox)/s),h=Math.floor((m.h-oy)/s),px=[];
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const cx=ox+(x+.5)*s-.5,cy=oy+(y+.5)*s-.5,c=[[],[],[]];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(let k=0;k<3;k++)c[k].push(m.d[(Math.min(m.h-1,Math.round(cy+j))*m.w+Math.min(m.w-1,Math.round(cx+i)))*4+k]);px.push(c.map(v=>v.sort((a,b)=>a-b)[4]))}
const bg=new Uint8Array(w*h),st=[0,w-1,(h-1)*w,w*h-1];while(st.length){const i=st.pop();if(bg[i]||Math.min(...px[i])<232)continue;bg[i]=1;const x=i%w;if(x)st.push(i-1);if(x<w-1)st.push(i+1);if(i>=w)st.push(i-w);if(i<w*(h-1))st.push(i+w)}
const D=(a,b)=>2*(a[0]-b[0])**2+4*(a[1]-b[1])**2+3*(a[2]-b[2])**2,fg=px.filter((_,i)=>!bg[i]);
const near=(q,P)=>{let b=0,d=1e9;P.forEach((c,i)=>{const e=D(q,c);if(e<d)d=e,b=i});return b};
if(!pal){pal=[fg[0]];while(pal.length<K){let b,d=-1;for(const q of fg){const e=Math.min(...pal.map(c=>D(q,c)));if(e>d)d=e,b=q}pal.push(b)}
for(let t=0;t<15;t++){const S=pal.map(()=>[0,0,0,0]);for(const q of fg){const z=S[near(q,pal)];q.forEach((v,k)=>z[k]+=v);z[3]++}pal=pal.map((c,i)=>S[i][3]?[0,1,2].map(k=>Math.round(S[i][k]/S[i][3])):c)}}
const d=Buffer.alloc(w*h*4);px.forEach((q,i)=>{if(bg[i])return;const c=pal[near(q,pal)];d.set([...c,255],i*4)});return{w,h,d,pal}};
