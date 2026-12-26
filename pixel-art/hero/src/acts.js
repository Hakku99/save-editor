const F=require("./frames.js"),{p,base,half,closed,happy,pose}=F,L=require("./poses.js").load,W=125,H=160,CX=62; // 头中线
const mk=()=>({w:W,h:H,d:Buffer.alloc(W*H*4)});
const put=(o,x,y,c)=>{if(x>=0&&y>=0&&x<W&&y<H&&c[3])o.d.set(c,(y*W+x)*4)};
const px=(a,x,y)=>x<0||y<0||x>=a.w||y>=a.h?[0,0,0,0]:a.d.subarray((y*a.w+x)*4,(y*a.w+x)*4+4);
const flip=a=>{const o={w:a.w,h:a.h,d:Buffer.alloc(a.d.length)};for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)o.d.set(px(a,a.w-1-x,y),(y*a.w+x)*4);return o};
const blit=(o,a,dx,dy,ok=()=>1)=>{for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(ok(x,y))put(o,x+dx,y+dy,px(a,x,y))};
const hx=h=>[...Buffer.from(h,"hex"),255],DK=hx("1b0243"),PK=hx("f10099"),BL=hx("0172af"),CR=hx("fffbe9");
const art=(o,rows,x,y,c,d=DK)=>rows.forEach((r,j)=>[...r].forEach((q,i)=>{if(q=="#")put(o,x+i,y+j,c);if(q=="o")put(o,x+i,y+j,d)}));
const isHead=(x,y)=>{if(y<=59||(y<=62&&x>=30&&x<=73))return true;if(y>65||(x>=30&&x<=73))return false;const[r,g,b,a]=px(base,x,y);return a&&(b>r+30&&g>20||(r+g+b<140&&(y<=62&&(x<22||x>81)||y<=60)))}; // 含兜帽下沿
const head=(o,a,dx,dy)=>blit(o,a,CX-51+dx,dy,isHead); // dx,dy 相对画布
// 身体：清掉原姿势的头，keep 指定要保留的手
const body=(a,neck,keep=()=>0)=>{const o={w:a.w,h:a.h,d:Buffer.from(a.d)};for(let y=0;y<neck;y++)for(let x=0;x<a.w;x++)if(!keep(x,y))o.d.fill(0,(y*a.w+x)*4,(y*a.w+x)*4+4);return o};
// 头部整体旋转：先用 scale2x 放大 8 倍再取样，线条不会碎
const up2=a=>{const o={w:a.w*2,h:a.h*2,d:Buffer.alloc(a.d.length*4)},k=(x,y)=>x<0||y<0||x>=a.w||y>=a.h?0:a.d.readUInt32BE((y*a.w+x)*4);for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){const P=k(x,y),A=k(x,y-1),B=k(x+1,y),C=k(x-1,y),D=k(x,y+1);[C==A&&C!=D&&A!=B?A:P,A==B&&A!=C&&B!=D?B:P,D==C&&D!=B&&C!=A?C:P,B==D&&B!=A&&D!=C?D:P].forEach((v,i)=>o.d.writeUInt32BE(v,((y*2+(i>>1))*o.w+x*2+(i&1))*4))}return o};
const memo=new Map(),big=f=>{if(!memo.has(f)){const l={w:103,h:149,d:Buffer.from(f.d)};for(let y=0;y<149;y++)for(let x=0;x<103;x++)if(!isHead(x,y))l.d.fill(0,(y*103+x)*4,(y*103+x)*4+4);memo.set(f,up2(up2(up2(l))))}return memo.get(f)};
const rotHead=(o,f,deg,dx,dy)=>{const b=big(f),t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t);for(let y=-20;y<90;y++)for(let x=-15;x<118;x++){const u=x+.5-51.5,v=y+.5-60;put(o,x+CX-51+dx,y+dy,px(b,Math.floor((u*c+v*s+51.5)*8),Math.floor((-u*s+v*c+60)*8)))}};
// 去掉头的站姿身体；辫根往上补几行，藏在兜帽下面，转头时不露缝
const trunk=src=>{const o={w:103,h:149,d:Buffer.from(src.d)};for(let y=0;y<=62;y++)for(let x=0;x<103;x++)if(isHead(x,y))o.d.fill(0,(y*103+x)*4,(y*103+x)*4+4);for(let y=56;y<=63;y++)for(let x=20;x<=82;x++)if(!px(o,x,y)[3])put103(o,x,y,px(src,x,64));return o};
const put103=(o,x,y,c)=>o.d.set(c,(y*103+x)*4);
module.exports={rotHead,trunk,W,H,CX,mk,put,px,flip,blit,art,head,body,PK,BL,CR,DK,hx};
const sit=L(__dirname+"/sit.png",8),dan=L(__dirname+"/dance.png",6.46),sng=L(__dirname+"/sing.png",6.46);for(let y=0;y<dan.h;y++)for(let x=0;x<dan.w;x++){const i=(y*dan.w+x)*4,[r,g,b]=dan.d.subarray(i,i+3);if(r>150&&g<10&&b>90&&!(x>=40&&x<=67&&y<=84)&&!(y>=84&&y<=95&&(x<21||x>84)))dan.d.set(hx(y>97&&x>12&&x<98?"dc9b88":"c04050"),i)}
for(let y=69;y<79;y++)for(let x=26;x<87;x++)if((x<37||x>76)&&Math.min(...sng.d.subarray((y*sng.w+x)*4,(y*sng.w+x)*4+3))>225)sng.d.fill(0,(y*sng.w+x)*4,(y*sng.w+x)*4+4);
Object.assign(module.exports,{sit,dan,sng});
