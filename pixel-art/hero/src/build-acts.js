const A=require("./acts.js"),F=require("./frames.js"),{rotHead,trunk,W,H,CX,mk,put,px,flip,blit,art,head,body,PK,BL,CR,DK,hx,sit,dan,sung}=A,{p,base,half,closed,happy}=F,fs=require("fs"),D=__dirname+"/../../../";
const S=body(sit,58),DN=body(dan,60,(x,y)=>x>=90&&y>=26||(x<=19&&y>=57));
const SK=F.get(base,52,48),DKB=F.get(base,40,42);
// 嘴型：a 大张 o 小圆
const mouth=(src,k)=>{const a=F.cp(src);for(let y=51;y<=60;y++)for(let x=44;x<=59;x++)F.set(a,x,y,k=="a"?F.get(happy,x,y):F.get(closed,x,y));if(k=="a")return a;for(let y=53;y<=57;y++)for(let x=46;x<=57;x++)F.set(a,x,y,SK);
const m=k=="a"?[".dddddddd.",".drrrrrrd.",".drrrrrrd.","..drppd..","...dddd..."]:["...dddd...","..drrrrd..","..drpprd..","...dddd..."];
m.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=".")F.set(a,47+i,53+j,{d:DKB,r:"cf4558",p:"f98a70"}[c])}));return a};
const openA=mouth(base,"a"),openO=mouth(base,"o"),hapA=mouth(happy,"a"),hapO=mouth(happy,"o");
const Z=["#####","...#.","..#..",".#...","#####"],z=["####","..#.",".#..","####"];
const N1=["..####","..#..#","..#..#","..#..#","###.##","###.##"],N2=["..#..","..##.","..#.#","..#..","###..","###.."];
const ol=(o,r,x,y,c)=>{for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])art(o,r,x+a,y+b,CR);art(o,r,x,y,c)}; // 浅色描边，深浅主题都看得清
const fr=(f)=>{const o=mk();f(o);return o};
// 坐下打盹：头慢慢低下去，冒 Z，最后惊醒
const st=(face,dy,zz=0)=>fr(o=>{blit(o,S,CX-47,H-sit.h);head(o,face,0,H-sit.h+dy);if(zz>0)ol(o,z,105,46,BL);if(zz>1)ol(o,Z,111,34,BL);if(zz>2)ol(o,Z,117,20,BL)});
// 唱歌：身体左右轻摆，头随拍子点，两侧飘音符
const sg=(face,dx,dy,n)=>fr(o=>{blit(o,sung,CX-51,H-149);rotHead(o,face,dx*4,dx,H-149+dy);F.tidy(o);
 if(n==1){ol(o,N1,113,40,PK);ol(o,N2,4,58,BL)}if(n==2){ol(o,N1,116,28,PK);ol(o,N2,2,44,BL)}if(n==3){ol(o,N2,113,14,PK);ol(o,N1,3,28,BL)}});
// 跳舞一：挥手跳步，左右镜像
const DF=flip(DN),dc=(m,face,up,dy=0)=>fr(o=>{const y=H-dan.h-up;blit(o,m?DF:DN,m?CX-52:CX-53,y);head(o,face,0,y+1+dy)});
const sq=(src,d)=>fr(o=>blit(o,src,CX-51,H-149+d,(x,y)=>1)); // 站姿过渡
const squash=d=>fr(o=>{for(let y=0;y<149;y++)for(let x=0;x<103;x++){if(y>=112&&y<112+d)continue;put(o,x+CX-51,H-149+y+(y<112?d:0),px(happy,x,y))}});
// 跳舞二：左右摇（脚不动，身体往一边荡，头整体平移，裙摆和辫梢反向慢半拍）
const sway=(face,t,lag)=>fr(o=>{const bd=F.braid(base,y=>Math.round(-lag*1.6*F.bend(y)/1.6),y=>Math.round(-lag*F.bend(y))),T=trunk(bd),dip=Math.abs(t)>.8?1:0,lean=y=>Math.round(t*4*Math.min(1,Math.max(0,(136-y)/70)));
 for(let y=0;y<149;y++)for(let x=0;x<103;x++)put(o,x+CX-51+lean(y),H-149+y+(y<112?dip:0),px(T,x,y));rotHead(o,face,t*6,lean(60),H-149+dip);F.tidy(o)});
const q=(...a)=>a;
// 悬停：歪头疑惑，问号弹出后上下浮动
const Q=["..#####..",".#######.","###...###","##.....##",".......##","......###","....####.","...###...","...##....","...##....",".........","...##....","...##...."];
const pz=(face,t,qy)=>fr(o=>{blit(o,trunk(base),CX-51,H-149);rotHead(o,face,-t*4,0,H-149);F.tidy(o);
 if(qy!=null)ol(o,Q,109,qy,PK)});
const acts={
sit:{n:1,f:{a:st(base,0),h:st(half,0),c:st(closed,0),d:st(closed,2),e:st(closed,3,1),g:st(closed,3,2),i:st(closed,2,3),k:st(closed,3,0),w:st(mouth(base,"o"),-2)},
 s:"aaaaaaaahchaaaaaahhhcccccchhhccccddddd"+"kkkkeeeeggggiiiiiddd".repeat(3)+"kkkkwwwwwaahchaaaaa"},
sing:{n:2,f:{a:sg(openA,-1,0,1),b:sg(openO,-1,1,1),c:sg(openA,0,0,2),d:sg(hapO,1,1,2),e:sg(hapA,1,0,3),f:sg(openO,0,1,3),g:sg(hapA,0,0,0),m:sg(base,0,1,0)},
 s:"mmaaabbaaaccffddeeeedd"+"ggmmaabbccccffeedd"+"gggggmm"},
puzzled:{f:{a:pz(F.puzzled,1,20),b:pz(F.puzzled,2,6),c:pz(F.puzzled,2,9),d:pz(F.puzzledC,2,9)},s:'abbbbccccbbbbccccbbbbccdcbbbbcccc'},
dance:{n:3,f:{a:dc(0,happy,0),b:dc(0,happy,5),c:dc(0,happy,2),s:squash(3),x:dc(1,happy,0),y:dc(1,happy,5),z:dc(1,happy,2)},
 s:"scbbcaascbbcaas"+"szyyzxxszyyzxxs"},
sway:{n:3,f:{a:sway(base,0,.5),b:sway(base,.6,.6),c:sway(happy,1,0),d:sway(happy,.6,-.6),e:sway(base,0,-.5),f:sway(base,-.6,-.6),g:sway(happy,-1,0),h:sway(happy,-.6,.6)},
 s:"abccdefgghabccdefggh"}};
const url=f=>"data:image/png;base64,"+fs.readFileSync(f).toString("base64"),out={},cell=[];
for(const k of['sing','dance','sway','sit','puzzled']){const{f,s,n}=acts[k],ks=Object.keys(f),t={w:W*ks.length,h:H,d:Buffer.alloc(W*ks.length*H*4)};ks.forEach((c,i)=>{for(let y=0;y<H;y++)f[c].d.copy(t.d,(y*t.w+i*W)*4,y*W*4,(y+1)*W*4)});
 const file=D+"pixel-art/hero/"+(k=="puzzled"?"hero-":"act-")+k+".png";p.write(file,t);out[k]=[url(file),t.w,H,ks.length,[...s].map(c=>ks.indexOf(c)),n];console.log(k,ks.length,"frames",(s.length*.12*(n||1)).toFixed(1)+"s",fs.statSync(file).size>>10,"KB");
}
{let h=fs.readFileSync(D+"index.html","utf8");const m=h.match(/^const ART = (\{.*\});?\r?$/m),art=JSON.parse(m[1]);art.spr[2]=out.puzzled.slice(0,5);delete out.puzzled;art.act=out;h=h.replace(m[1],()=>JSON.stringify(art));fs.writeFileSync(D+"index.html",h);console.log("written")}
