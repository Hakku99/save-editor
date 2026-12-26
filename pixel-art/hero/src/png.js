const z=require("zlib"),fs=require("fs");
exports.read=f=>{const b=fs.readFileSync(f);let p=8,d=[];while(p<b.length){let n=b.readUInt32BE(p);if(b.toString("latin1",p+4,p+8)=="IDAT")d.push(b.subarray(p+8,p+8+n));p+=n+12}
const w=b.readUInt32BE(16),h=b.readUInt32BE(20),B=b[25]==6?4:3,W=w*B,r=z.inflateSync(Buffer.concat(d)),o=Buffer.alloc(W*h);
for(let y=0;y<h;y++){const f=r[y*(W+1)];for(let x=0;x<W;x++){const a=x>=B?o[y*W+x-B]:0,u=y?o[(y-1)*W+x]:0,c=x>=B&&y?o[(y-1)*W+x-B]:0,q=a+u-c,P=Math.abs(q-a),Q=Math.abs(q-u),R=Math.abs(q-c);o[y*W+x]=r[y*(W+1)+1+x]+[0,a,u,(a+u)>>1,P<=Q&&P<=R?a:Q<=R?u:c][f]}}if(B==3){const t=Buffer.alloc(w*h*4,255);for(let i=0;i<w*h;i++)o.copy(t,i*4,i*3,i*3+3);return{w,h,d:t}}return{w,h,d:o}};
exports.write=(f,{w,h,d})=>{const r=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++)d.copy(r,y*(w*4+1)+1,y*w*4,(y+1)*w*4);
const ch=(t,b)=>{const c=Buffer.concat([Buffer.from(t),b]),o=Buffer.alloc(c.length+8);o.writeUInt32BE(b.length);c.copy(o,4);o.writeUInt32BE(z.crc32(c)>>>0,c.length+4);return o};
const H=Buffer.alloc(13);H.writeUInt32BE(w);H.writeUInt32BE(h,4);H[8]=8;H[9]=6;fs.writeFileSync(f,Buffer.concat([Buffer.from("89504e470d0a1a0a","hex"),ch("IHDR",H),ch("IDAT",z.deflateSync(r,{level:9})),ch("IEND",Buffer.alloc(0))]))};
exports.zoom=(im,s,x0=0,y0=0,w=im.w,h=im.h,grid=0)=>{const o={w:w*s,h:h*s,d:Buffer.alloc(w*h*s*s*4)};for(let y=0;y<h*s;y++)for(let x=0;x<w*s;x++){const X=x0+(x/s|0),Y=y0+(y/s|0),i=(Y*im.w+X)*4,j=(y*w*s+x)*4;if(im.d[i+3])im.d.copy(o.d,j,i,i+4);else o.d.writeUInt32BE(0xe8eaf2ff,j);
if(grid&&((x%s==0&&X%10==0)||(y%s==0&&Y%10==0)))o.d.writeUInt32BE(0x00ff00ff,j)}return o};
