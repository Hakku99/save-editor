const F=require("./frames.js"),{p,W,H,base,half,closed,happy,pose}=F,fs=require("fs"),D=__dirname+"/../../../";
// 每格 0.12s：眼 o/h/c，呼吸 b，辫梢 s（比呼吸慢半拍），右耳 e。共 40 格 4.8s
const blink={14:"h",15:"c",16:"h",31:"h",32:"c",33:"h",34:"o",35:"h",36:"c",37:"h"},ear={24:1,26:1},N=40,src={o:base,h:half,c:closed};
const uniq=[],seq=[];for(let i=0;i<N;i++){const b=+(i%20>=10),sw=+(i%20>=13||i%20<3),k=[blink[i]||"o",b,sw,ear[i]||0].join();let q=uniq.indexOf(k);if(q<0)q=uniq.push(k)-1;seq.push(q)}
const st={w:W*uniq.length,h:H,d:Buffer.alloc(W*uniq.length*H*4)};uniq.forEach((k,q)=>{const[e,b,sw,r]=k.split(",");const f=pose(src[e],{b:+b,sw:+sw,ear:+r});for(let y=0;y<H;y++)f.d.copy(st.d,(y*st.w+q*W)*4,y*W*4,(y+1)*W*4)});
const crop=a=>{const o={w:56,h:56,d:Buffer.alloc(56*56*4)};for(let y=0;y<56;y++)a.d.copy(o.d,y*224,((y+8)*W+24)*4,((y+8)*W+80)*4);return o};
const A=D+"pixel-art/hero/";p.write(A+"hero.png",st);p.write(A+"hero-happy.png",happy);p.write(A+"face-calm.png",crop(base));p.write(A+"face-happy.png",crop(happy));
const url=f=>"data:image/png;base64,"+fs.readFileSync(A+f).toString("base64");
let h=fs.readFileSync(D+"index.html","utf8");const m=h.match(/^const ART = (\{.*\});?\r?$/m),art=JSON.parse(m[1]);
console.log(uniq.length,seq.join(),"old",art.spr.map(a=>a.slice(1)),art.face.map(a=>a.slice(1)),Object.keys(art),"KB",fs.statSync(A+"hero.png").size>>10);
art.spr=[[url("hero.png"),st.w,H,uniq.length,seq],[url("hero-happy.png"),W,H]];art.face=[[url("face-calm.png"),56,56],[url("face-happy.png"),56,56]];
h=h.replace(m[1],()=>JSON.stringify(art)).replace(/(<link rel="icon"[^>]*href=")[^"]*/,(_,a)=>a+art.face[0][0]); // 网站图标用同一张头像
fs.writeFileSync(D+"index.html",h);
