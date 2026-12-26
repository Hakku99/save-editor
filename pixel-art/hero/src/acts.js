const F=require("./frames.js"),{p,base,half,closed,happy,pose}=F,L=require("./poses.js").load,W=125,H=160,CX=62; // 头中线
const mk=()=>({w:W,h:H,d:Buffer.alloc(W*H*4)});
const put=(o,x,y,c)=>{if(x>=0&&y>=0&&x<W&&y<H&&c[3])o.d.set(c,(y*W+x)*4)};
const px=(a,x,y)=>x<0||y<0||x>=a.w||y>=a.h?[0,0,0,0]:a.d.subarray((y*a.w+x)*4,(y*a.w+x)*4+4);
const flip=a=>{const o={w:a.w,h:a.h,d:Buffer.alloc(a.d.length)};for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)o.d.set(px(a,a.w-1-x,y),(y*a.w+x)*4);return o};
const blit=(o,a,dx,dy,ok=()=>1)=>{for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(ok(x,y))put(o,x+dx,y+dy,px(a,x,y))};
const hx=h=>[...Buffer.from(h,"hex"),255],DK=hx("100231"),PK=hx("f10099"),BL=hx("0172af"),CR=hx("fffbe9");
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
const trunk=src=>{const o={w:103,h:149,d:Buffer.from(src.d)};for(let y=0;y<=62;y++)for(let x=0;x<103;x++)if(isHead(x,y))o.d.fill(0,(y*103+x)*4,(y*103+x)*4+4);for(let y=56;y<=63;y++)for(let x=20;x<=82;x++)if(!px(o,x,y)[3]||((x<=33||x>=69)&&y<64)){const c=px(src,x,64);put103(o,x,y,c[0]>180&&c[1]<10?DK:c)}return o}; // 蝴蝶结的粉色不往上补
const put103=(o,x,y,c)=>o.d.set(c,(y*103+x)*4);
module.exports={rotHead,trunk,W,H,CX,mk,put,px,flip,blit,art,head,body,PK,BL,CR,DK,hx};
const sit=L(__dirname+"/sit.png",8),dan=L(__dirname+"/dance.png",6.46),sng=L(__dirname+"/sing.png",6.46);for(let y=0;y<dan.h;y++)for(let x=0;x<dan.w;x++){const i=(y*dan.w+x)*4,[r,g,b]=dan.d.subarray(i,i+3);if(r>150&&g<10&&b>90&&!(x>=40&&x<=67&&y<=84)&&!(y>=84&&y<=95&&(x<21||x>84)))dan.d.set(hx(y>97&&x>12&&x<98?"dc9b88":"c04050"),i)}
for(let y=69;y<79;y++)for(let x=26;x<87;x++)if((x<37||x>76)&&Math.min(...sng.d.subarray((y*sng.w+x)*4,(y*sng.w+x)*4+3))>225)sng.d.fill(0,(y*sng.w+x)*4,(y*sng.w+x)*4+4);
// 跳舞的手：灰手指还原成肤色
for(let y=0;y<dan.h;y++)for(let x=0;x<dan.w;x++)if((x>=91&&y<=44)||(x<=17&&y>=57&&y<=70)){const c=px(dan,x,y),h=Buffer.from(c).toString("hex",0,3);if(["4c3b52","756477","9997a6","813187"].includes(h)&&c[3])dan.d.set(hx("fee7c5"),(y*dan.w+x)*4)}
const dot=(a,x0,y0,x1,y1,c,ok=()=>1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(px(a,x,y)[3]&&ok(px(a,x,y)))a.d.set(hx(c),(y*a.w+x)*4)},pink=c=>c[0]>150&&c[1]<10;
dot(sit,1,97,3,99,"bb0283",c=>c[1]>200);dot(dan,39,63,45,66,"c24255",pink);dot(dan,65,63,68,67,"c24255",pink);dot(dan,86,82,88,86,"c24255",pink);dot(dan,38,89,44,93,"100231",c=>c[1]>200);
F.tidy(sit);F.tidy(dan);
{const s={...dan,d:Buffer.from(dan.d)},k=(x,y)=>{const c=px(s,x,y);return c[3]&&c[0]<20&&c[1]<5};for(let y=74;y<dan.h-1;y++)for(let x=1;x<dan.w-1;x++){let n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)n+=k(x+i,y+j);if(n==9&&!(y<84&&x>45&&x<67))dot(dan,x,y,x,y,y<100?"023887":y<136?"480943":"8b0e4f")}} // 披肩里衬和后脚的靴子原来是一整块黑
// 唱歌的身体：站姿去掉垂下的手，再接上 sing.png 的双手（右边用左边镜像），衣服才和其他动作一样
const sung=trunk(base);{const m=x=>102-x;
 for(let y=85;y<=101;y++){const e=Math.min(36,125-y);for(let x=y<94?20:15;x<e;x++)for(const X of[x,m(x)])put103(sung,X,y,[0,0,0,0]);for(const X of[e,m(e)])put103(sung,X,y,DK)}
 for(let y=83;y<=84;y++)for(let x=20;x<30;x++)for(const X of[x,m(x)])put103(sung,X,y,[0,0,0,0]);
 const s=(x,y)=>{const c=px(sng,x+5,y+sng.h-149);return x<45&&y<77&&pink(c)?hx("fee7c5"):c},arm=(x,y)=>(x>=41&&x<=47&&y>=72&&y<=81)||(x>=30&&x<=43&&y>=80&&y<=89),on=[];
 for(let y=70;y<=91;y++)for(let x=28;x<=48;x++)if(arm(x,y)&&s(x,y)[3])on.push([x,y,s(x,y)]);
 for(const[x,y]of on)for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(!arm(x+u,y+v))for(const X of[x+u,m(x+u)])put103(sung,X,y+v,DK);
 for(const[x,y,c]of on)for(const X of[x,m(x)])put103(sung,X,y,c);F.tidy(sung)}
Object.assign(module.exports,{sit,dan,sung});
