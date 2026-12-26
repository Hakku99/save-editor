const p=require("./png.js"),fs=require("fs");
const R=require("./down.js")(__dirname+"/stand.png"),raw=p.read(__dirname+"/stand.png"),W=103,H=149,X0=12,Y0=12; // 左右各留 2px 给辫子
const hex=h=>[...Buffer.from(h,"hex"),255];
const mk=()=>({w:W,h:H,d:Buffer.alloc(W*H*4)}),cp=a=>({w:W,h:H,d:Buffer.from(a.d)});
const get=(a,x,y)=>x<0||y<0||x>=W||y>=H?Buffer.alloc(4):a.d.subarray((y*W+x)*4,(y*W+x)*4+4);
const set=(a,x,y,c)=>{if(x>=0&&y>=0&&x<W&&y<H)a.d.set(typeof c=="string"?hex(c):c,(y*W+x)*4)};
const base=mk();
const lum=(r,g,b)=>r*.3+g*.59+b*.11;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x+X0,Y=y+Y0,i=(Y*R.w+X)*4;if(!R.d[i+3])continue;let[r,g,b]=R.d.subarray(i,i+3);
 const cx=Math.round(1.97+(X+.5)*6.46-.5),cy=Math.round(.4+(Y+.5)*6.46-.5),j=(cy*raw.w+cx)*4;
 // 辫子蝴蝶结和披肩边上围住的背景白块
 if((x<17||x>85)&&y>78&&Math.min(...raw.d.subarray(j,j+3))>=238)continue;
 if((x<34||x>69)&&y>=62&&y<=80&&Math.min(...raw.d.subarray(j,j+3))>=246)continue;
 if(b>r+40&&b>g+20){ // 蓝色系统一成原来的配色
  const l=lum(r,g,b);[r,g,b]=l>105?[1,114,175]:l>50?[2,56,135]:[r,g,b]}
 else if(r>225&&g<60&&b>90)[r,g,b]=[241,0,153];
 set(base,x,y,[r,g,b,255])}
for(let y=62;y<99;y++)for(let x=0;x<W;x++)if(x<24||x>78){const c=get(base,x,y);if(c[3]&&lum(...c)>150&&Math.max(...c.subarray(0,3))-Math.min(...c.subarray(0,3))<50)set(base,x,y,[0,0,0,0])}
{const s=cp(base);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=get(s,x,y);if(c[3]&&Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2])<45&&lum(...c)>75&&lum(...c)<225&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,k])=>!get(s,x+i,y+k)[3]))set(base,x,y,[0,0,0,0])}} // 去掉灰边
// 清理：杂色并进正式配色；封住 1~3px 的小洞；轮廓外的亮点删掉，轮廓断口补上（蝴蝶结细环除外）
const OUT="100231",FIX={"4c3b52":OUT,"11145d":"023887","813187":"480943",cfcad2:"fcfbea",fffbe9:"fcfbea","9997a6":"f7c2a3","88c8db":"f7c2a3",dd9e8f:"f7c2a3",dc9b88:"f7c2a3","756477":"f7c2a3",a3006b:"bb0283",c04050:"c24255"};
const N4=[[1,0],[-1,0],[0,1],[0,-1]];
const tidy=a=>{const w=a.w,h=a.h,q=(x,y)=>x<0||y<0||x>=w||y>=h?null:a.d[(y*w+x)*4+3]?a.d.toString("hex",(y*w+x)*4,(y*w+x)*4+3):"",put=(x,y,c)=>a.d.set(c?hex(c):[0,0,0,0],(y*w+x)*4),each=f=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)f(x,y)};
 each((x,y)=>{const c=FIX[q(x,y)];if(c)put(x,y,c)});
 const seen=new Set;each((x,y)=>{if(q(x,y)!==""||seen.has(y*w+x))return;const st=[[x,y]],c=[];let rim=0;seen.add(y*w+x);while(st.length){const[i,j]=st.pop();c.push([i,j]);for(const[u,v]of N4){const X=i+u,Y=j+v,t=q(X,Y);if(t===null)rim=1;else if(t===""&&!seen.has(Y*w+X)){seen.add(Y*w+X);st.push([X,Y])}}}if(!rim&&c.length<4)for(const[i,j]of c)put(i,j,OUT)});
 const dark=c=>c===OUT||c==="480943",todo=[];each((x,y)=>{const c=q(x,y);if(!c||dark(c)||c==="f10099"||c==="bb0283")return;const n=N4.map(([u,v])=>q(x+u,y+v));if(n.includes(""))todo.push([x,y,n.some(t=>t&&!dark(t))?OUT:""])});for(const t of todo)put(...t);return a};
for(const[x,y]of[[84,26],[85,26],[85,27]])set(base,x,y,[0,0,0,0]); // 兜帽右侧多出来的小疙瘩
for(const y of[39,40])set(base,32,y,"f0ac74");
for(let y=64;y<=73;y++)for(let x=20;x<=82;x++)if((x<36||x>66)&&lum(...get(base,x,y))>195&&Math.min(...get(base,x,y).subarray(0,3))>200){const st=[[x,y]],c=[[x,y]],k=new Set([y*W+x]);while(st.length){const[i,j]=st.pop();for(const[u,v]of N4){const X=i+u,Y=j+v,t=get(base,X,Y);if(t[3]&&Math.min(...t.subarray(0,3))>200&&!k.has(Y*W+X)){k.add(Y*W+X);st.push([X,Y]);c.push([X,Y])}}}if(c.length<7)for(const[i,j]of c)set(base,i,j,OUT)} // 辫子和披肩之间没抠掉的白底
tidy(base);
module.exports={p,W,H,base,get,set,cp,mk,tidy};
const SK=[...get(base,52,48)],DK=[...get(base,40,42)],HR=[...get(base,28,44)],MO="a94a5c",hexOf=c=>Buffer.from(c).toString("hex");
// 坐标：原图 x + 2
const M=(a,s,ox,oy,k)=>s.forEach((r,j)=>[...r].forEach((c,i)=>{if(k[c])set(a,ox+i,oy+j,k[c])}));
const K={b:"f18878",s:SK,d:DK,m:MO,p:"f98a70",w:"fffbe9",r:"cf4558",h:HR};
const mouth=(a)=>M(a,["ssssssssssss","ssmssssssmss","sssmmmmmmsss","ssssssssssss"],46,54,K);
const HS=hex("a94a5c"),clearEyes=a=>{for(let y=38;y<=52;y++){for(const[l,h]of[[35,46],[57,69]])for(let x=l;x<=h;x++){const c=get(a,x,y);if(y<40?lum(...c)<60:y<51||lum(...c)>235)set(a,x,y,SK)}
 if(y>=40&&y<=48){set(a,33,y,HR);set(a,34,y,HS);set(a,70,y,HS);set(a,71,y,HR)}}};
const both=(a,s,oy)=>{M(a,s,35,oy,K);M(a,s.map(r=>[...r].reverse().join("")),70-s[0].length,oy,K)};
mouth(base);
const blank=cp(base);clearEyes(blank);
for(let y=43;y<=47;y++)for(const x of[29,30,31,32,33,34,35,70,71,72,73,74,75,76])if(lum(...get(blank,x,y))<75)set(blank,x,y,HR); // 头发里剩下的睫毛尖
for(let y=40;y<=50;y++){const i=y>43&&y<48?35:34;for(const[x,c]of[[33,HR],[34,HR],[i,"aa364d"]]){set(blank,x,y,c);set(blank,104-x,y,c)}} // 鬓发边缘带一点弧度
const closed=cp(blank);
both(closed,["d..........","dd........d","ddd......dd",".dddddddddd","..dddddddd."],45);
const half=cp(base);
{const o=cp(base);for(const [a,b] of [[35,46],[57,69]])for(let x=a;x<=b;x++){for(let y=38;y<=43;y++)if(y>39||lum(...get(o,x,y))<60)set(half,x,y,SK);for(let y=40;y<=42;y++)if(hexOf(get(o,x,y))==hexOf(DK))set(half,x,y+4,DK)}
 for(let y=40;y<=44;y++){set(half,33,y,HR);set(half,34,y,HS);set(half,70,y,HS);set(half,71,y,HR)}}
// 开心：头发眉毛和平时一样，只从 happy.png 取嘴，眼睛和腮红另画
const happy=cp(blank);{const Q=require("./down.js")(__dirname+"/happy.png",{pal:R.pal}),q=(x,y)=>[...Q.d.subarray(((y+Y0)*Q.w+x+X0)*4,((y+Y0)*Q.w+x+X0)*4+4)];
 for(let y=51;y<=60;y++)for(let x=44;x<=59;x++){const c=q(x,y);set(happy,x,y,lum(...c)>225||hexOf(c).startsWith("dd9e8f")?SK:c)}
 both(happy,[".pppppp.","pppppppp","pppppppp",".pppppp."].map(r=>r.replace(/p/g,"b")),49);
 both(happy,["...dddddd...",".ddddddddddd","dddd.....ddd","dd.........d"],44)}
for(const a of[closed,half,happy]){const s=cp(a),sk=hexOf(SK);for(let y=32;y<=42;y++)for(let x=36;x<=68;x++)if([[1,0],[-1,0],[0,1],[0,-1]].filter(([i,k])=>hexOf(get(s,x+i,y+k))==sk).length>=3)set(a,x,y,SK)}

const puzzled0=base,K2={...K,r:"a02848",l:"fcb591",n:"73164c"};
const both2=(a,r,oy,ox=35)=>{M(a,r,ox,oy,K2);M(a,r.map(q=>[...q].reverse().join("")),105-ox-r[0].length,oy,K2)};
for(const a of[closed,half,happy])set(a,42,37,SK);set(puzzled0,42,37,SK);
// 疑惑：左眉用原图的，右眉擦掉重画低一点；嘴微微张开。睁眼闭眼共用，眨眼时眉毛不跳
const brow=a=>{for(const[y,l,h]of[[31,60,64],[32,60,65],[33,60,66],[34,60,61],[35,61,61]])for(let x=l;x<=h;x++)set(a,x,y,HR);M(a,["....nnnn","nnnn...."],59,34,{n:"480943"})};
const puzzled=cp(base);brow(puzzled);
M(puzzled,["ssssssssssss","ssssddddssss","sssdrrrrdsss","sssdrpprdsss","ssssddddssss"],46,53,K2);
const puzzledC=cp(closed);brow(puzzledC);M(puzzledC,["ssssssssssss","ssssddddssss","sssdrrrrdsss","sssdrpprdsss","ssssddddssss"],46,53,K2);
// 辫子：逐行找出整条辫子的轮廓再平移，相邻行最多差 1px，所以不会断开。dl/dr 是左右辫每行的位移
const CAP=[[62,32],[70,31],[75,28],[80,24],[84,21],[88,20],[91,20],[93,17],[95,15],[106,15]],cap=y=>{for(let i=1;i<CAP.length;i++)if(y<=CAP[i][0]){const[p,q]=[CAP[i-1],CAP[i]];return Math.round(p[1]+(q[1]-p[1])*(y-p[0])/(q[0]-p[0]))}return 15};
const bend=y=>y<74?0:y<90?1:2;
const span=(a,m,y)=>{const X=x=>m?W-1-x:x,o=[];for(let x=0;x<=cap(y);x++){const c=get(a,X(x),y);if(!c[3])continue;if((c[2]>c[0]+30&&lum(...c)>35)||(lum(...c)>228&&y<93))break;o.push(x)}return o};
const braid=(src,dl,dr)=>{const a=cp(src);for(const m of[0,1])for(let y=62;y<=106;y++){const d=(m?-dr(y):dl(y))|0;if(!d)continue;const X=x=>m?W-1-x:x,xs=span(src,m,y);if(!xs.length)continue;const R=xs[xs.length-1],next=get(src,X(R+1),y);
 for(const x of xs)set(a,X(x),y,[0,0,0,0]);if(d<0&&next[3])for(let x=R;x>R+d;x--)set(a,X(x),y,next);for(const x of xs)set(a,X(x+d),y,get(src,X(x),y))}return a};
// 身体变形：b 呼吸(裙摆以上下沉 1px)，sw 辫梢外摆，ear 右耳抖动
const pose=(src,{b=0,sw=0,ear=0})=>{let a=cp(src);
 if(ear){const s=cp(a);for(let y=0;y<16;y++)for(let x=72;x<W;x++)set(a,x,y,[0,0,0,0]);const dx=y=>y<5?2*ear:y<11?ear:0;
  for(let y=0;y<16;y++)for(let x=72;x<W;x++){const d=dx(y),k=x-d;set(a,x,y,k<76&&x>=72?get(s,Math.min(x,75),y):get(s,k,y))}}
 if(sw)a=braid(a,y=>-sw*bend(y),y=>sw*bend(y));
 if(b){const s=cp(a);for(let y=0;y<=112;y++)for(let x=0;x<W;x++)set(a,x,y,y?get(s,x,y-1):[0,0,0,0])}
 return a};
Object.assign(module.exports,{closed,half,happy,puzzled,puzzledC,pose,braid,bend,span});
