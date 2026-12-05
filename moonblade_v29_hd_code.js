// =====================================================================
// Moonblade v29c: โค้ดใหม่ทั้งหมดของการรื้อทำฉากใหม่ (คัดมาจาก index.html ตรงตัว)
// อยู่ใน index.html ก่อนบรรทัด "// title background flyover"
//
// ส่วนประกอบ:
//  - hdQ / hdBox / hdFloor / hdCyl / hdArch / hdColumn : ตัวช่วยสร้างรูปทรงแบบแบ่งย่อย (ให้แสงอบลงได้ละเอียด)
//  - hdSkull / hdBone / hdCandles / hdCrystal / hdChain : ของตกแต่ง
//  - bakeLights / bakePoint / hdFinish / bakeK : อบแสงไฟทุกดวงลงจุดยอด (แสงคบเพลิง/โคม/ลาวาทั่วฉาก)
//  - drawKit (แทนของเดิม) : พร็อพ 3D ได้แสงที่อบไว้
//  - hdBeams / hdAmb / hdFlames : ลำแสงโปร่งแสง ฝุ่น/ประกายไฟลอย เปลวไฟซ้อนชั้นพร้อมแสงเรือง
//  - buildDungeonHD : ดันเจี้ยนอัสสุร (โถงกระดูก ระเบียงพลธนู เหมืองโกเลม ห้องบัลลังก์ปีศาจ)
//  - buildLavaHD    : ถ้ำลาวาอัคนี (บะซอลต์ บ่อลาวาไหล ลาวาตก หินย้อย สุสานอัศวินเถ้า เหมืองลาวา บัลลังก์อัคคี)
//  - buildShrineHD  : ศาลเจ้าจันทร์เงิน (ป่าไผ่ โทริอิ โคมหิน ศาลหลังคากระเบื้อง)
//  - tHouse / stoneWall / stoneTower / lampPost (แทนของเดิม) + hdTownMat : หมู่บ้านจันทร์เสี้ยว
//  - hdForestFX + หิ่งห้อย + hdForestDeco (เห็ดยักษ์ ซากหิน ขอนไม้ ถ้ำหมาป่า วงหินรูน) : ป่าเงาจันทร์
// การแก้ในโค้ดเดิม (shader, draw, setupLights ฯลฯ) ดูได้ในไฟล์ moonblade_v29_changes.diff
// =====================================================================
// ================= v29: HD world rebuild (baked light + new materials) =================
var KHD=1;
function hdQ(g,A,B,Cc,D,nu,nv,col,h,cf){
  const L=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u0=i/nu,u1=(i+1)/nu,v0=j/nv,v1=(j+1)/nv;
    const P=(u,v)=>L(L(A,B,u),L(D,Cc,u),v);g.quad(P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1),cf?cf(i,j):col,h);}}
// subdivided box (local transform), bottom-anchored like g.box; nb = skip bottom face
function hdBox(g,w,h,d,col,st,nb){const x=w/2,z=d/2,P=[];for(let i=0;i<8;i++)P.push(g.p(i&1?x:-x,i&2?h:0,i&4?z:-z));const H=g.p(0,h/2,0);
  const F=[[0,1,3,2,w,h],[4,5,7,6,w,h],[0,1,5,4,w,d],[2,3,7,6,w,d],[0,2,6,4,h,d],[1,3,7,5,h,d]];
  for(let k=0;k<6;k++){if(nb&&k===2)continue;const f=F[k];hdQ(g,P[f[0]],P[f[1]],P[f[2]],P[f[3]],Math.max(1,Math.ceil(f[4]/st)),Math.max(1,Math.ceil(f[5]/st)),col,H);}}
// floor rectangle in world coords, split into cells of ~st with per-cell colour fn
function hdFloor(g,x0,z0,x1,z1,y,st,cf){const nu=Math.max(1,Math.round((x1-x0)/st)),nv=Math.max(1,Math.round((z1-z0)/st));const dx=(x1-x0)/nu,dz=(z1-z0)/nv;
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=x0+i*dx,b=z0+j*dz;g.quad([a,y,b],[a+dx,y,b],[a+dx,y,b+dz],[a,y,b+dz],cf(a+dx/2,b+dz/2),[a+dx/2,y-5,b+dz/2]);}}
// vertical stack of cylinder bands (gives vertices along the height for baked light)
function hdCyl(g,rt,rb,h,seg,col,nv,smooth){nv=Math.max(1,nv|0);for(let k=0;k<nv;k++){const y0=h*k/nv,y1=h*(k+1)/nv;push();T(0,y0,0);g.cyl(rb+(rt-rb)*(k+1)/nv,rb+(rt-rb)*k/nv,y1-y0,seg,col,k===nv-1?true:false,smooth!==false);pop();}}
// arch band in local XY plane (x across, y up), extruded along z; springs at y=0 from x=-sx..sx, apex sy
function hdArch(g,sx,sy,th,dp,seg,col,pw){pw=pw||1;const z=dp/2;const O=t=>[-Math.cos(t)*sx,Math.pow(Math.sin(t),pw)*sy],I=t=>[-Math.cos(t)*(sx-th),Math.pow(Math.sin(t),pw)*Math.max(0.01,sy-th)];
  for(let i=0;i<seg;i++){const t0=i/seg*Math.PI,t1=(i+1)/seg*Math.PI,tm=(t0+t1)/2;const o0=O(t0),o1=O(t1),i0=I(t0),i1=I(t1),om=O(tm),im=I(tm);
    const H=g.p((om[0]+im[0])/2,(om[1]+im[1])/2,0);const p=(q,zz)=>g.p(q[0],q[1],zz);
    g.quad(p(o0,z),p(o1,z),p(i1,z),p(i0,z),col,H);g.quad(p(o0,-z),p(o1,-z),p(i1,-z),p(i0,-z),col,H);
    g.quad(p(o0,z),p(o1,z),p(o1,-z),p(o0,-z),col,H);g.quad(p(i0,z),p(i1,z),p(i1,-z),p(i0,-z),col,H);}}
// classical column: plinth, torus, banded shaft, capital, abacus
function hdColumn(g,x,z,h,r,col,cap,st){const pm=g.m;push();T(x,0,z);g.m=12;hdBox(g,r*2.9,0.55,r*2.9,cap||col,st||1.4,true);
  push();T(0,0.55,0);g.m=12;g.cyl(r*1.18,r*1.4,0.32,16,cap||col,true,true);pop();
  push();T(0,0.87,0);g.m=12;hdCyl(g,r*0.92,r,h-1.75,16,col,Math.ceil((h-1.75)/1.6));pop();
  push();T(0,h-0.88,0);g.m=12;g.cyl(r*1.5,r*0.95,0.5,16,cap||col,true,true);pop();
  push();T(0,h-0.38,0);g.m=12;hdBox(g,r*3.1,0.38,r*3.1,cap||col,1.4);pop();pop();g.m=pm;}
function hdSkull(g,x,y,z,yaw,s){const pm=g.m;g.m=0;push();T(x,y,z);RY(yaw||0);SCL(s,s,s);const b=C('#d9cfbc');
  push();T(0,0.13,0);SCL(1,0.92,1.15);g.sph(0.16,10,b,true);pop();push();T(0,0.02,0.07);g.box(0.17,0.08,0.14,b);pop();
  const k=C('#1a1410');for(const sx of[-1,1]){push();T(sx*0.058,0.12,0.15);g.sph(0.042,6,k,true);pop();}push();T(0,0.07,0.17);g.sph(0.022,5,k,true);pop();pop();g.m=pm;}
function hdBone(g,x,y,z,a,l){const pm=g.m;g.m=0;const b=C('#d4c8b0');push();T(x,y,z);RY(a);RZ(Math.PI/2);push();T(0,-l/2,0);g.cyl(0.032,0.032,l,5,b,false);pop();
  for(const s of[-1,1]){push();T(0,s*l/2,0);g.sph(0.055,5,b,true);pop();}pop();g.m=pm;}
function hdCandles(g,x,y,z,n,R){const pm=g.m;for(let i=0;i<n;i++){const a=i/n*6.28+R()*0.6,rr=i?0.09+R()*0.06:0,hh=0.14+R()*0.22,cx=x+Math.sin(a)*rr,cz=z+Math.cos(a)*rr;
    g.m=0;push();T(cx,y,cz);g.cyl(0.035,0.04,hh,7,C('#efe6cf'),true,true);pop();g.m=15;push();T(cx,y+hh+0.005,cz);g.cyl(0,0.022,0.07,5,C('#ffcf66'),true,true);pop();}g.m=pm;}
function hdCrystal(g,x,z,s,col,R){const pm=g.m;g.m=15;const n=3+(R()*4|0);for(let i=0;i<n;i++){const a=R()*6.28,rr=i?R()*0.45*s:0,h=(0.7+R()*1.3)*s,r=(0.12+R()*0.1)*s;
    push();T(x+Math.sin(a)*rr,0,z+Math.cos(a)*rr);RZ((R()-0.5)*0.7);RX((R()-0.5)*0.7);g.cyl(r*0.9,r,h,6,col,false,false);push();T(0,h,0);g.cyl(0,r*0.9,r*1.6,6,col,false,false);pop();pop();}g.m=pm;}
function hdChain(g,x,y0,y1,z,col){const pm=g.m;g.m=0;const n=Math.max(1,Math.round((y0-y1)/0.22));for(let j=0;j<n;j++){push();T(x,y0-j*0.22,z);RY(j%2?Math.PI/2:0);g.box(0.05,0.2,0.13,col);pop();}g.m=pm;}
// ---- baked point lights -> per-vertex RGB (aL)
function bakeLights(v,lights,o){o=o||{};const n=v.length/10,out=new Float32Array(n*3);const rs=o.rs||1,BS=6,B=new Map();
  for(const l of lights){if(l.nb)continue;l.bk=1;const r=l.r*rs*(l.br||1);const z0=Math.floor((l.z-r)/BS),z1=Math.floor((l.z+r)/BS);for(let k=z0;k<=z1;k++){let a=B.get(k);if(!a)B.set(k,a=[]);a.push(l);}}
  for(let i=0;i<n;i++){const q=i*10,px=v[q],py=v[q+1],pz=v[q+2],nx=v[q+3],ny=v[q+4],nz=v[q+5];const arr=B.get(Math.floor(pz/BS));if(!arr)continue;let r=0,gg=0,b=0;
    for(const l of arr){const dx=l.x-px,dy=l.y-py,dz=l.z-pz,d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-3,R=l.r*rs*(l.br||1);if(d>=R)continue;let a=1-d/R;a*=a;
      const k=a*(0.25+0.75*Math.max(0,(dx*nx+dy*ny+dz*nz)/d))*2.4*(l.bi||1);r+=l.c[0]*k;gg+=l.c[1]*k;b+=l.c[2]*k;}
    const m=Math.max(r,gg,b),cap=o.cap||4;if(m>cap){r*=cap/m;gg*=cap/m;b*=cap/m;}out[i*3]=r;out[i*3+1]=gg;out[i*3+2]=b;}
  return out;}
function bakePoint(x,y,z){let r=0,g=0,b=0;for(const l of Z.lights){if(!l.bk)continue;const R=l.r*(Z.bkRs||1)*(l.br||1),d=Math.hypot(l.x-x,l.y-y,l.z-z);if(d>=R||d<0.9)continue;let a=1-d/R;a*=a;const k=a*0.62*2.4*(l.bi||1);r+=l.c[0]*k;g+=l.c[1]*k;b+=l.c[2]*k;}const m=Math.max(r,g,b);if(m>1.3){r*=1.3/m;g*=1.3/m;b*=1.3/m;}return[r,g,b];}
function hdFinish(g,o){o=o||{};const lb=bakeLights(g.v,Z.lights,o);Z.bkRs=o.rs||1;Z.env=g.build();const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,lb,gl.STATIC_DRAW);Z.env.lb=b;
  if(Z.kit)for(const k of Z.kit)k.bl=null;}
function bakeK(){if(!Z||Z.bkK===undefined)return 1;let k=Z.bkK;if(Z.bkN){const d=(window.__FU&&window.__FU.EC&&window.__FU.EC.day)||0;k*=0.12+0.88*(1-d);}if(Z.bkF)k*=1+0.035*Math.sin(frame*0.23)+0.025*Math.sin(frame*0.61+1.3);return k;}
// kit props get one baked light value per object (constant attribute)
drawKit=function(){if(!kitOn()||!Z.kit)return;const cx=CAM.x,cz=CAM.z,fx=Math.sin(CAM.yaw),fz=Math.cos(CAM.yaw),tx=CAM.tx,tz=CAM.tz,lim=SHMODE?34:(S.gfx==='low'?60:95);
  const bk=!SHMODE&&Z.env&&Z.env.lb;if(bk)setupLights(1);
  for(const o of Z.kit){const g=KW.g[o.k];if(!g)continue;
    if(SHMODE){if(Math.hypot(o.x-tx,o.z-tz)-o.r>lim)continue;}
    else{const dx=o.x-cx,dz=o.z-cz;if(Math.hypot(dx,dz)-o.r>lim+(o.r>15?160:0))continue;if(dx*fx+dz*fz<-o.r-4)continue;}
    if(bk){if(!o.bl)o.bl=bakePoint(o.x,o.y+0.9,o.z);AL[0]=o.bl[0];AL[1]=o.bl[1];AL[2]=o.bl[2];}
    push();T(o.x,o.y,o.z);RY(o.yaw);SCL(o.s,o.s,o.s);draw(g,o.t||W1,1,0,0);pop();}
  if(bk){AL[0]=AL[1]=AL[2]=0;setupLights(0);}
  if(!SHMODE&&Z.theme==='forest'){const tt=frame/60;for(let i=0;i<9;i++){const g=KW.g[i%3?'cloud_small':'cloud_big'];const zz=CAM.tz-60+((i*47+tt*1.2)%170),xx=((i*71)%120)-60;
    push();T(xx,48+(i%4)*7,zz);RY(i);SCL(9+i%3*3);draw(g,W1,1,0.35,0);pop();}}};
// translucent light shafts + motes (drawn in the transparent pass)
function hdBeams(){if(!Z||!Z.beams||SHMODE)return;const tz=CAM.tz,dy=(window.__FU&&window.__FU.EC&&window.__FU.EC.day)||0;for(const b of Z.beams){if(Math.abs(b.z-tz)>55)continue;if(b.day&&dy<0.08)continue;const fl=(0.85+0.15*Math.sin(frame*0.02+b.z))*(b.day?dy:1);
    push();T(b.x,b.y,b.z);RY(b.yaw);RX(b.pitch);for(let k=0;k<3;k++){push();RY(k*1.047);T(0,-b.len/2,0);SCL(b.w*(1-k*0.18),b.len,0.04);draw(GEO.boxC,C(b.col),b.a*fl*(k?0.6:1),1,0);pop();}pop();
    if(frame%14===0&&Math.random()<0.6){const t=Math.random();part(b.x+(b.ex-b.x)*t+rand(-0.4,0.4),b.y+(b.ey-b.y)*t,b.z+rand(-0.5,0.5),b.mote||'#dfe8ff',1,0.004,150,0.07,-0.0004);}}}
{const _tw=townDraw;townDraw=function(){_tw();try{if(window.KHD)hdFlames();hdBeams();hdAmb();}catch(e){}};}
function hdAmb(){if(!Z||!Z.hdAmb||SHMODE||frame%6)return;const a=Z.hdAmb;const x=CAM.tx+rand(-9,9),z=CAM.tz+rand(-4,16);part(x,rand(0.3,a.h||5),z,pick(a.c),1,a.v||0.006,a.l||160,a.s||0.06,a.g===undefined?-0.0004:a.g);}

// layered translucent flames + halos for every fire light (replaces the old opaque cones)
function hdFlames(){if(!Z||SHMODE)return;const cx=CAM.x,cz=CAM.z;
  for(const L of Z.lights){if(!L.fire)continue;const dz=L.z-CAM.tz;if(dz>55||dz<-25||Math.abs(L.x-CAM.tx)>60)continue;const big=L.fire===2,ph=L.z*3.1+L.x*1.7,t=frame;
    const f=1+0.13*Math.sin(t*0.37+ph)+0.07*Math.sin(t*0.91+ph*2.0),sw=0.05*Math.sin(t*0.23+ph),by=L.y-(big?0.25:0.32),S=big?1.45:1;
    const tongues=big?[[0,0,1],[0.22,0.1,0.72],[-0.2,-0.12,0.68]]:[[0,0,1]];
    for(const[ox,oz,k]of tongues){const hh=0.42*S*k*f;
      push();T(L.x+ox*S,by+hh*0.55,L.z+oz*S);RZ(sw);SCL(0.16*S*k,hh,0.16*S*k);draw(GEO.sphL,C('#ff5a14'),0.62,1,0);pop();
      push();T(L.x+ox*S,by+hh*0.42,L.z+oz*S);RZ(sw*0.6);SCL(0.1*S*k,hh*0.7,0.1*S*k);draw(GEO.sphL,C('#ffb84a'),0.8,1,0);pop();
      push();T(L.x+ox*S,by+hh*0.3,L.z+oz*S);SCL(0.055*S*k,hh*0.38,0.055*S*k);draw(GEO.sphL,C('#fff3cf'),0.92,1,0);pop();}
    const yaw=Math.atan2(cx-L.x,cz-L.z);push();T(L.x,by+0.3*S,L.z);RY(yaw);RX(Math.PI/2);
    for(const[r,a]of[[0.32,0.13],[0.62,0.07],[1.0,0.035]]){push();SCL(r*(big?1.5:1)*f,1,r*(big?1.5:1)*f);draw(GEO.disc,C('#ff9a3c'),a,1,0);pop();}pop();
    if(t%9===0&&Math.random()<(big?0.9:0.35))part(L.x+rand(-0.1,0.1)*S,by+0.5*S,L.z+rand(-0.1,0.1)*S,pick(['#ffb74d','#ff7043','#ffe082']),1,0.012,big?70:45,0.06,-0.006);}}

// ---- v29 dungeon: crypt / archers' gallery / golem mine / demon throne hall
function hdBeam(x,y,z,fx,fy,fz,w,col,a){const dx=fx-x,dy=fy-y,dz=fz-z,len=Math.hypot(dx,dy,dz);(Z.beams||(Z.beams=[])).push({x,y,z,ex:fx,ey:fy,len,w,col,a,pitch:Math.acos(-dy/len),yaw:Math.atan2(-dx,-dz)});}
function buildDungeonHD(z){
  const g=new GB();mReset();const R=seeded(23);Z.cols=[];Z.plats=[];Z.lights=[];Z.kit=[];Z.beams=[];
  LQ_BUILD=gfxLevel().hq===0;const LQ=LQ_BUILD,ST=LQ?3:1.25,WST=LQ?3.5:1.3,L=z.L,CW=12.5,AW=22,ZA=310;
  const reg=zz=>zz<29?0:zz<120?1:zz<210?2:zz<300?3:zz<ZA?4:5;
  g.m=0;g.quad([-60,-0.03,-20],[60,-0.03,-20],[60,-0.03,L+20],[-60,-0.03,L+20],C('#07050a'),[0,-1,0]);
  // ---------- floors
  const fcol=(x,zz)=>{const r=reg(zz),k=R();
    if(r===0)return mixC('#5e574c','#6a6256',k);
    if(r===1)return mixC('#56565f','#66646e',k);
    if(r===2)return mixC('#66605a','#76706a',k);
    if(r===3)return mixC('#4a4038','#5a4e42',k);
    if(r===4)return mixC('#4c4652','#5a5462',k);
    return Math.abs(x)<1.8?mixC('#5a1018','#6a141c',k):mixC('#3c3644','#48424f',k);};
  g.m=11;hdFloor(g,-CW,-1,CW,210,0,ST,fcol);
  g.m=20;hdFloor(g,-CW,210,CW,300,0,ST,fcol);
  g.m=11;hdFloor(g,-CW,300,CW,ZA,0,ST,fcol);hdFloor(g,-AW,ZA,-1.8,L+0.5,0,ST,fcol);hdFloor(g,1.8,ZA,AW,L+0.5,0,ST,fcol);
  g.m=18;hdFloor(g,-1.8,ZA,1.8,392,0.025,ST,()=>mixC('#3e0810','#4a0c14',R()));
  g.m=0;for(const s of[-1,1]){push();T(s*1.95,0.02,(ZA+392)/2);g.box(0.16,0.04,392-ZA,C('#8a6a22'));pop();}
  // ---------- walls
  const wcol=zz=>{const r=reg(zz);return r===1?mixC('#4e4c57','#5c5a66',R()):r===2?mixC('#5a524c','#6a625a',R()):r===5?mixC('#3e3040','#4a3a4c',R()):mixC('#4c4652','#585260',R());};
  const wall=(x,zz,w,d,h,c,m)=>{push();T(x,0,zz);g.m=m||12;hdBox(g,w,h,d,c,WST,true);pop();};
  for(let zz=0;zz<ZA;zz+=6)for(const s of[-1,1]){const r=reg(zz+3);if(r===3)continue;wall(s*13.5,zz+3,2,6,9.5,wcol(zz+3));
    g.m=12;push();T(s*12.35,0,zz+3);hdBox(g,0.32,0.6,6,mixC('#3a3640','#45404c',R()),WST,true);pop();
    push();T(s*12.4,9.5,zz+3);hdBox(g,0.6,0.35,6,mixC('#4a4450','#565060',R()),WST);pop();}
  // golem mine: raw rock walls with bulges
  for(let zz=210;zz<300;zz+=6)for(const s of[-1,1]){wall(s*13.6,zz+3,2.2,6,9.5,mixC('#4a4038','#5a4c40',R()),20);}
  for(let i=0;i<(LQ?40:140);i++){const zz=211+R()*88,s=R()<0.5?-1:1,y=R()*8.5,sc=0.6+R()*1.4;g.m=20;push();T(s*(12.6+R()*0.3),y,zz);RY(R()*6);SCL(sc*0.7,sc,sc*1.3);g.sph(1,LQ?6:9,mixC('#4a3f36','#625244',R()),false,0.4);pop();if(y<2.2&&sc>0.9)Z.cols.push({x:s*(12.4-sc*0.55),z:zz,r:sc*0.6});}
  // arena walls (taller)
  for(let zz=ZA;zz<L;zz+=6)for(const s of[-1,1]){wall(s*23,zz+3,2,6,14,wcol(zz+3));g.m=12;push();T(s*21.85,0,zz+3);hdBox(g,0.32,0.8,6,mixC('#2e2632','#382e3c',R()),WST,true);pop();
    push();T(s*21.9,14,zz+3);hdBox(g,0.6,0.4,6,mixC('#3a2e3e','#463848',R()),WST);pop();}
  for(const s of[-1,1])wall(s*17.75,ZA,10.5,2,14,wcol(ZA));
  wall(0,L+1,48,2,16,mixC('#3a2c3c','#443446',R()));wall(0,-1,28,2,9.5,wcol(0));
  // ---------- corridor pillars, ribs, blind arcades, torches
  for(let zz=6;zz<306;zz+=12){const r=reg(zz);
    for(const s of[-1,1]){
      if(r===3){g.m=16;push();T(s*12.0,0,zz);hdBox(g,0.55,8.8,0.55,mixC('#5d4330','#6d4e38',R()),1.4,true);pop();
        push();T(s*11.75,6.3,zz);RZ(s*0.78);g.box(0.28,3.0,0.28,C('#5a402c'));pop();}
      else hdColumn(g,s*12.2,zz,9.5,0.62,r===1?mixC('#5a5862','#666470',R()):mixC('#625a54','#706862',R()),r===1?C('#6c6a74'):C('#7a726a'),WST);
      if(kitOn())kit('torch_mounted',s*11.2,zz,s>0?-Math.PI/2:Math.PI/2,1.6,3.0);else{g.m=0;push();T(s*11.3,3.6,zz);g.box(0.5,0.25,0.25,C('#5d4037'));pop();}
      Z.lights.push({x:s*11.1,y:4.1,z:zz,c:[1.0,0.5,0.18],r:9,fire:1,torch:1,br:1.45,bi:1.05});Z.cols.push({x:s*12.2,z:zz,r:1.0});}
    if(r===3){g.m=16;push();T(0,8.6,zz);hdBox(g,25,0.5,0.6,mixC('#5d4330','#6a4c36',R()),1.6);pop();
      g.m=0;hdChain(g,0,8.6,6.9,zz,C('#3a3a40'));g.m=15;push();T(0,6.35,zz);g.cyl(0.16,0.2,0.5,6,C('#ffc46b'),true,true);pop();g.m=0;push();T(0,6.85,zz);g.cyl(0.05,0.24,0.12,6,C('#2a2a2e'));pop();push();T(0,6.2,zz);g.cyl(0.24,0.05,0.1,6,C('#2a2a2e'));pop();
      Z.lights.push({x:0,y:6.3,z:zz,c:[1.0,0.66,0.32],r:9,bi:0.9});}
    else{g.m=12;push();T(0,9.5,zz);hdArch(g,12.2,3.4,0.62,0.85,LQ?8:18,r===1?C('#5c5a64'):C('#6a625c'),0.85);pop();}
    if(zz+12<306&&r!==3&&reg(zz+12)!==3)for(const s of[-1,1]){g.m=12;push();T(s*12.45,5.3,zz+6);RY(Math.PI/2);hdArch(g,5.35,2.7,0.32,0.22,LQ?6:12,r===1?C('#55535e'):C('#635b56'),0.9);pop();}}
  // ---------- region 1: crypt niches, sarcophagi, bones, candles
  for(let zz=12;zz<114;zz+=12)for(const s of[-1,1]){
    for(let row=0;row<2;row++)for(let c=-1;c<=1;c++){const nz=zz+c*1.65,ny=1.35+row*1.25;g.m=0;push();T(s*12.47,ny,nz);g.box(0.04,0.72,1.18,C('#120e14'));pop();
      g.m=12;for(const[dy,hh]of[[-0.42,0.12],[0.38,0.1]]){push();T(s*12.43,ny+dy,nz);g.box(0.12,hh,1.36,C('#6a6872'));pop();}
      if(R()<0.78)hdSkull(g,s*12.25,ny-0.36,nz+(R()-0.5)*0.3,s>0?-Math.PI/2:Math.PI/2,1.05);else for(let b=0;b<3;b++)hdBone(g,s*12.22,ny-0.32+b*0.05,nz,R()*0.5,0.5);}
    if((zz/12)%2===0&&zz>=36){const sx=s*10.6,sz=zz+6;g.m=12;push();T(sx,0,sz);hdBox(g,1.3,0.75,2.5,C('#5e5c66'),1.2,true);T(0,0.75,0);hdBox(g,1.45,0.16,2.65,C('#6a6872'),1.2);T(0,0.16,0);
      g.m=0;push();T(0,0.12,-0.7);SCL(0.42,0.28,0.32);g.sph(1,9,C('#74727c'),true);pop();push();T(0,0.08,0.25);SCL(0.36,0.2,1.0);g.sph(1,9,C('#6e6c76'),true);pop();pop();
      Z.cols.push({x:sx,z:sz-0.8,r:0.85},{x:sx,z:sz+0.8,r:0.85});hdCandles(g,sx+(s>0?-0.45:0.45),0.91,sz+1.05,3,R);Z.lights.push({x:sx,y:1.4,z:sz+1.0,c:[1.0,0.62,0.3],r:4.5,bi:1.1});}
    for(let k=0;k<(zz>=30?3:0);k++){const bx=s*(11.2-R()*1.2),bz=zz+2+R()*8;if(R()<0.5)hdSkull(g,bx,0,bz,R()*6,0.95);for(let b=0;b<3;b++)hdBone(g,bx+(R()-0.5)*0.6,0.03,bz+(R()-0.5)*0.6,R()*6,0.4+R()*0.2);}}
  // ---------- region 2: archers' gallery: tall windows + moon shafts, mezzanine, racks
  for(let zz=126;zz<204;zz+=12)for(const s of[-1,1]){const wz=zz+6;
    g.m=15;push();T(s*12.46,6.0,wz);g.box(0.03,2.4,1.25,C('#5a78c8'));pop();push();T(s*12.46,8.4,wz);RZ(Math.PI/2);g.cyl(0.625,0.625,0.03,12,C('#5a78c8'),true,false);pop();
    g.m=12;push();T(s*12.44,5.85,wz);g.box(0.14,0.16,1.6,C('#6e6862'));pop();push();T(s*12.43,6.0,wz);g.box(0.1,2.6,0.1,C('#585250'));pop();
    for(const d of[-1,1]){push();T(s*12.43,6.0,wz+d*0.7);g.box(0.12,2.6,0.14,C('#6e6862'));pop();}
    Z.lights.push({x:s*11.4,y:6.6,z:wz,c:[0.36,0.5,1.0],r:6.5,bi:1.1,nb:0});hdBeam(s*12.3,7.6,wz,s*4.0,0,wz+2.5,1.25,'#9bb4ff',0.07);Z.lights.push({x:s*4.6,y:0.7,z:wz+2.2,c:[0.4,0.55,1.0],r:4.2,bi:0.9});
    g.m=16;for(let k=0;k<4;k++){push();T(s*11.55,4.55,zz+1.5+k*3);g.box(1.9,0.28,0.28,C('#5a3f2c'));pop();}
    push();T(s*11.35,4.75,wz);hdBox(g,2.0,0.12,12,mixC('#6d4c34','#7a5640',R()),1.5);pop();
    for(let k=0;k<5;k++){push();T(s*10.4,4.87,zz+0.5+k*2.75);g.box(0.12,0.85,0.12,C('#4e3626'));pop();}push();T(s*10.4,5.72,wz);g.box(0.1,0.1,12,C('#5a3f2c'));pop();
    if(R()<0.55){if(kitOn())kit(R()<0.5?'weaponrack':'target',s*11.0,zz+3,s>0?-Math.PI/2:Math.PI/2,R()<0.5?0.9:1.0);else{g.m=-1;target(g,s*11.0,zz+3,s>0?-Math.PI/2:Math.PI/2);}Z.cols.push({x:s*11.0,z:zz+3,r:0.7});}
    if(kitOn()&&R()<0.6)kit(R()<0.5?'banner_patternA_red':'banner_patternB_blue',s*12.9,zz,s>0?-Math.PI/2:Math.PI/2,1.3,0.2);}
  // ---------- region 3: golem mine: rails, carts, crystals, ore
  g.m=16;for(let zz=212;zz<298;zz+=0.9){push();T(-8.6,0.04,zz);g.box(1.7,0.08,0.26,mixC('#4e3626','#5d4330',R()));pop();}
  g.m=0;for(const dx of[-0.56,0.56]){push();T(-8.6+dx,0.1,255);g.box(0.08,0.12,86,C('#7b808a'));pop();}
  for(const cz of[228,262,289]){g.m=16;push();T(-8.6,0.42,cz);RY(R()*0.1);hdBox(g,1.4,0.85,2.0,C('#5a412e'),1.0);pop();g.m=0;
    for(const wx of[-0.62,0.62])for(const wz of[-0.6,0.6]){push();T(-8.6+wx,0.3,cz+wz);RZ(Math.PI/2);T(0,-0.06,0);g.cyl(0.24,0.24,0.12,10,C('#2e2e33'));pop();}
    g.m=20;push();T(-8.6,1.25,cz);SCL(0.65,0.38,0.95);g.sph(1,8,C('#4a443e'),false,0.5);pop();hdCrystal(g,-8.6,cz,0.35,C('#4dd0e1'),R);Z.cols.push({x:-8.6,z:cz-0.7,r:0.9},{x:-8.6,z:cz+0.7,r:0.9});}
  for(let i=0;i<(LQ?10:22);i++){const zz=214+R()*82,s=R()<0.5?-1:1,x=s*(11.3-R()*0.6);if(Math.abs(zz%12-6)<1.8)continue;const col=R()<0.6?C('#4fc3f7'):C('#9575cd');
    hdCrystal(g,x,zz,0.7+R()*0.7,col,R);Z.lights.push({x:x-s*0.6,y:1.0,z:zz,c:col[0]>0.5?[0.55,0.45,1.0]:[0.25,0.75,1.0],r:6,bi:0.9});Z.cols.push({x,z:zz,r:0.7});}
  for(let i=0;i<(LQ?8:20);i++){const zz=214+R()*82,s=R()<0.5?-1:1;rock(g,s*(10.6+R()*1.2),zz,0.4+R()*0.6,mixC('#4a4038','#5e5044',R()));}
  // ---------- region 4/5 transition: grand portal arch with keystone
  g.m=12;push();T(0,9.5,ZA-0.2);hdArch(g,12.5,4.6,1.0,2.2,LQ?10:22,C('#4a3e4e'),0.8);pop();
  g.m=0;push();T(0,13.6,ZA+0.9);SCL(1.3,1.3,1.3);hdSkull(g,0,0,0,0,2.4);pop();
  for(const s of[-1,1]){g.m=0;push();T(s*1.0,15.6,ZA+0.9);RZ(-s*0.5);g.cyl(0,0.22,1.4,6,C('#2a1f2a'),true,false);pop();}
  // ---------- throne hall: grand columns, arcades, vault ribs, braziers, chandeliers, statues, rose window
  for(let zz=316;zz<396;zz+=14){for(const s of[-1,1]){hdColumn(g,s*20.5,zz,13,1.0,mixC('#4a3c4c','#564658',R()),C('#5e4c60'),WST);Z.cols.push({x:s*20.5,z:zz,r:1.2});
      if(zz+14<396){g.m=12;push();T(s*20.5,13,zz+7);RY(Math.PI/2);hdArch(g,7.0,3.6,0.75,1.1,LQ?8:16,C('#4e4050'),0.85);pop();}
      g.m=0;push();T(s*19.0,6.5,zz);g.box(0.12,0.12,0.6,C('#2a2a2e'));pop();Z.lights.push({x:s*19.0,y:7.0,z:zz,c:[1,0.45,0.12],r:12,fire:1,br:1.3});}
    g.m=12;push();T(0,13,zz);hdArch(g,20.5,7.0,0.9,1.2,LQ?10:24,C('#4a3c4c'),0.8);pop();}
  for(const[x,zz]of[[-9,328],[9,328],[-9,378],[9,378]]){g.m=0;push();T(x,0,zz);for(let k=0;k<3;k++){push();RY(k*2.094);T(0.32,0,0);RZ(0.28);g.cyl(0.06,0.08,1.55,5,C('#2c2a2e'));pop();}
      T(0,1.45,0);g.cyl(0.95,0.45,0.5,12,C('#3e3a40'),true,true);T(0,0.5,0);g.m=15;g.cyl(0.8,0.8,0.06,12,C('#ff7a1a'),true,false);pop();
    Z.lights.push({x,y:2.3,z:zz,c:[1.0,0.35,0.1],r:14,fire:2,br:1.3});Z.cols.push({x,z:zz,r:0.8});}
  for(const cz of[341,369]){g.m=0;hdChain(g,0,19,10.4,cz,C('#2a2a30'));push();T(0,10.2,cz);for(let k=0;k<16;k++){const a=k/16*6.283;push();T(Math.sin(a)*2.2,0,Math.cos(a)*2.2);RY(a);g.box(0.12,0.12,0.92,C('#2e2c32'));pop();}
      for(let k=0;k<8;k++){const a=k/8*6.283;hdCandles(g,Math.sin(a)*2.2,0.06,Math.cos(a)*2.2,1,R);}pop();
    for(let k=0;k<4;k++){g.m=0;push();T(0,10.2,cz);RY(k*Math.PI/2+Math.PI/4);T(2.2,0,0);RZ(0.588);g.box(0.06,3.97,0.06,C('#2a2a30'));pop();}
    Z.lights.push({x:0,y:10.4,z:cz,c:[1.0,0.66,0.35],r:13,bi:1.2});}
  // rose window + throne
  g.m=15;push();T(0,10.5,L-0.06);RX(Math.PI/2);g.cyl(3.4,3.4,0.04,28,C('#c8304a'),true,false);pop();
  push();T(0,10.5,L-0.14);RX(Math.PI/2);g.cyl(1.4,1.4,0.04,18,C('#ffb74d'),true,false);pop();
  g.m=12;for(let k=0;k<12;k++){push();T(0,10.5,L-0.26);RZ(k*Math.PI/6);T(0,1.35,0);g.box(0.16,2.1,0.12,C('#3a2c3c'));pop();}
  push();T(0,10.5,L-0.3);for(let k=0;k<28;k++){const a=k/28*6.283;push();T(Math.sin(a)*3.5,Math.cos(a)*3.5,0);RZ(-a);g.box(0.85,0.32,0.2,C('#4a3a4c'));pop();}pop();
  Z.lights.push({x:0,y:9.5,z:L-2.5,c:[1.0,0.3,0.42],r:16,bi:0.75});hdBeam(0,10.5,L-0.4,0,0,L-9,2.4,'#ff8aa0',0.05);
  g.m=12;push();T(0,0,394);hdBox(g,12,0.35,6,C('#3a2c3c'),1.2,true);T(0,0.35,0.3);hdBox(g,9,0.35,4.6,C('#46344a'),1.2);T(0,0.35,0.3);hdBox(g,6.4,0.35,3.6,C('#523c56'),1.2);pop();
  {const TD=C('#1e1418'),TR=C('#4a0c18'),GD=C('#9a7428');g.m=12;push();T(0,1.05,394.9);hdBox(g,3.2,0.95,2.0,TD,0.8);T(0,0.95,0);g.m=18;push();T(0,0,-0.05);g.box(2.6,0.18,1.7,TR);pop();
    g.m=12;push();T(0,0,0.75);hdBox(g,3.0,5.4,0.55,TD,0.9);pop();g.m=18;push();T(0,0.6,0.46);g.box(2.1,3.9,0.06,TR);pop();
    g.m=0;for(const s of[-1,1]){push();T(s*1.52,0,-0.45);g.box(0.34,1.35,1.95,TD);T(0,1.35,0);g.box(0.46,0.14,2.05,GD);pop();push();T(s*1.52,0.1,0.75);g.box(0.12,5.3,0.62,GD);pop();
      push();T(s*1.25,5.4,0.75);g.cyl(0,0.24,1.5,6,GD,true,true);pop();push();T(s*0.62,5.4,0.75);g.cyl(0,0.18,1.0,6,GD,true,true);pop();}
    push();T(0,5.4,0.75);g.cyl(0,0.34,2.6,6,GD,true,true);pop();push();T(0,5.35,0.75);g.box(3.1,0.16,0.66,GD);pop();pop();hdSkull(g,0,5.25,395.3,Math.PI,2.0);}
  for(const s of[-1,1]){const sx=s*9.5,sz=391;g.m=12;push();T(sx,0,sz);RY(Math.PI+s*0.35);hdBox(g,3.2,1.3,3.2,C('#4a3e4e'),1.2,true);T(0,1.3,0);
      g.m=20;const sc=C('#5c5660');for(const lx of[-0.55,0.55]){push();T(lx,0,0);hdCyl(g,0.42,0.5,2.6,10,sc,2);pop();}push();T(0,2.6,0);SCL(1.6,1.9,1.1);g.sph(1,12,sc,true);pop();
      push();T(0,4.85,0.15);SCL(0.62,0.7,0.62);g.sph(1,10,sc,true);pop();for(const h of[-1,1]){push();T(h*0.45,5.35,0.1);RZ(-h*0.7);g.cyl(0,0.16,1.3,6,C('#3e3840'),true,false);pop();}
      for(const h of[-1,1]){push();T(h*1.2,3.9,-0.5);RY(h*0.4);RZ(h*0.25);SCL(0.18,3.6,2.2);g.box(1,1,1,C('#4a4450'));pop();}
      push();T(0,0.05,1.25);g.box(0.24,3.2,0.12,C('#7b7f88'));pop();push();T(0,3.05,1.25);g.box(1.3,0.2,0.2,C('#5c5660'));pop();push();T(0,3.25,1.25);g.box(0.16,0.8,0.16,C('#3e3840'));pop();pop();
    Z.cols.push({x:sx,z:sz,r:1.9});const k1=s*6.6;g.m=12;push();T(k1,0,388.5);hdBox(g,0.8,1.1,0.8,C('#4a3e4e'),1);pop();hdCandles(g,k1,1.1,388.5,4,R);Z.lights.push({x:k1,y:1.7,z:388.5,c:[1.0,0.6,0.3],r:5,bi:1});}
  g.m=15;push();T(0,0.035,353);g.ring(5.6,5.8,0,Math.PI*2,48,C('#5a1a78'));pop();push();T(0,0.035,353);g.ring(4.3,4.4,0,Math.PI*2,40,C('#4a1464'));pop();
  for(let k=0;k<8;k++){const a=k/8*6.283;push();T(Math.sin(a)*5.0,0.036,353+Math.cos(a)*5.0);RY(a);g.box(0.12,0.01,0.55,C('#7a3a8c'));pop();}
  Z.lights.push({x:0,y:0.8,z:353,c:[0.62,0.2,1.0],r:9,bi:0.8});
  if(kitOn()){kit('banner_triple_red',0,399.4,Math.PI,1.7);kit('chest_gold',4.6,391.5,Math.PI,1.0);kit('chest',-4.6,391.5,Math.PI,0.9);kit('rubble_large',-16,330,0.5,0.7);kit('rubble_half',16,386,2.2,0.9);kit('sword_shield',-6,392.5,0.3,1.0,0.6);
    for(const zz of[323,351,379])for(const s of[-1,1])kit('banner_patternA_red',s*22.0,zz,s>0?-Math.PI/2:Math.PI/2,1.9,1.5);
    kit('table_long_decorated_A',-10.2,18.5,0,0.75);Z.cols.push({x:-10.2,z:17.4,r:0.9},{x:-10.2,z:19.6,r:0.9});kit('keg',11.4,25.6,0.5,0.55);kit('barrel_large',-12,22.2,0,0.5);kit('bed_decorated',-9.6,5.6,Math.PI/2,0.7);
    for(let i=0;i<14;i++){const zz=34+R()*170,s=R()<0.5?-1:1,x=s*(11.0-R()*0.8);if(Math.abs(zz%12-6)<2)continue;kit(R()<0.5?'barrel_large':(R()<0.5?'crates_stacked':'box_stacked'),x,zz,R()*6,R()<0.5?0.55:0.45);Z.cols.push({x,z:zz,r:0.7});}}
  // ---------- camp (safe zone)
  g.m=-1;palisade(g,-12.4,-4.4,28.8);palisade(g,4.4,12.4,28.8);for(let x=4.4;x<=12.4;x+=1){Z.cols.push({x,z:28.8,r:0.5},{x:-x,z:28.8,r:0.5});}
  pennant(g,-8,10.6,3.4,'#b71c1c');pennant(g,8.5,11.4,3.4,'#1565c0');pennant(g,-4.6,28.6,4,'#ffd54f');pennant(g,4.6,28.6,4,'#ffd54f');
  cannonProp(g,-3.8,22.8,0.6);Z.cols.push({x:-3.8,z:22.8,r:0.9});dummy(g,-11.6,10.6);Z.cols.push({x:-11.6,z:10.6,r:0.4});
  push();T(-12,0,15.6);g.box(0.12,1.6,2.2,C('#4e342e'));for(let i=0;i<4;i++){push();T(0.1,0.3,-0.8+i*0.55);g.box(0.05,1.5,0.06,C('#9eaab3'));pop();}pop();
  tent(g,-8,8,1,'#8d6e63');tent(g,8.5,9,1,'#6d4c41');tent(g,9.2,20.5,1.45,'#6a1b9a');Z.cols.push({x:-8,z:8,r:1.9},{x:8.5,z:9,r:1.9},{x:9.2,z:20.5,r:2.6});
  push();T(9.2,0,23.6);g.box(0.12,4.2,0.12,C('#5d4037'));T(-0.5,3.0,0);g.box(1,1.2,0.05,C('#ffb300'));pop();
  questBoard(g,5.6,25.2,-Math.PI/2);Z.cols.push({x:5.6,z:24.2,r:0.25},{x:5.6,z:26.2,r:0.25});
  push();T(-2,0,13);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;push();T(Math.sin(a)*0.7,0.1,Math.cos(a)*0.7);g.sph(0.22,5,C('#5f5f66'));pop();}pop();
  Z.lights.push({x:-2,y:1,z:13,c:[1.0,0.55,0.2],r:11,fire:2,bi:0.8});
  for(const[x,zz,r]of[[-10,24,0],[-10.5,25.3,0.4],[10.6,14,0.2],[-4,4,0]]){push();T(x,0,zz);RY(r);g.box(1,1,1,C('#6d4c41'));pop();Z.cols.push({x,z:zz,r:0.7});}
  g.m=18;for(const[x,zz,w,d,c]of[[-6,12.6,2.2,3.4,'#4a3570'],[2.4,17,3.0,2.0,'#5e2a22'],[-7.8,20.4,2.4,1.8,'#22405e']]){push();T(x,0.03,zz);g.box(w,0.03,d,C(c));pop();}
  for(const[lx,lz]of[[-4.4,28.2],[4.4,28.2]]){g.m=15;push();T(lx,3.2,lz);g.cyl(0.14,0.18,0.42,6,C('#ffc46b'),true,true);pop();Z.lights.push({x:lx,y:3.2,z:lz,c:[1.0,0.7,0.35],r:7,bi:0.9});}
  // ---------- jump platforms (same footprint as before)
  const PL=[[5,60,3,3,1.4],[-6,105,3,4,1.2],[6,150,4,3,1.6],[-5,200,3,3,1.3],[4,255,3,4,1.5],[-15,350,4,4,1.6],[15,365,4,4,1.6]];
  for(const[x,zz,w,d,h]of PL){g.m=12;push();T(x,0,zz);hdBox(g,w,h,d,C(zz>300?'#463a4a':'#4e4858'),1.0,true);T(0,h,0);g.m=11;hdBox(g,w+0.12,0.1,d+0.12,C(zz>300?'#5c4c60':'#6a6474'),1.0);pop();Z.plats.push({x,z:zz,w,d,h});}
  Z.lights.push({x:0,y:2,z:z.portal.z,c:[0.3,1.0,0.5],r:12});
  hdFinish(g,{rs:1,cap:3.2});
  Z.fogA=lin('#1b1628');Z.fogB=lin('#07050c');Z.fogR=[12,62];Z.L_dir=nrm([0.2,0.95,0.25]);Z.L_c=[0.1,0.1,0.15];Z.sky=[0.085,0.08,0.13];Z.gnd=[0.035,0.03,0.045];Z.expo=2.5;Z.stars=0;
  Z.bkK=1;Z.bkF=1;Z.hdAmb={c:['#cfc6b8','#a7a0b8'],h:6,v:0.004,l:200,s:0.05,g:-0.0002};
}

// ---- v29 lava cave: basalt floor with magma veins, flowing lava basins & falls, jagged cave walls, ash-knight graveyard, lava mine, infernal throne
function buildLavaHD(z){
  const g=new GB();mReset();const R=seeded(41);Z.cols=[];Z.plats=[];Z.lights=[];Z.kit=[];Z.lava=[];Z.beams=[];Z.hdLava=1;
  LQ_BUILD=gfxLevel().hq===0;const LQ=LQ_BUILD,ST=LQ?3:1.25,WST=LQ?3.5:1.4,L=z.L,CW=14,AW=22,ZA=310;
  g.m=0;g.quad([-60,-0.6,-20],[60,-0.6,-20],[60,-0.6,L+20],[-60,-0.6,L+20],C('#100604'),[0,-5,0]);
  const pools=[[-6,60,2.2],[7,92,2.6],[-4,138,2.4],[6,168,2.0],[-7,235,2.6],[5,262,2.4],[-3,290,2.2],[-14,340,3.2],[14,345,3.0],[-12,372,2.8],[13,376,2.6]];
  for(const[x,zz,r]of pools)Z.lava.push({x,z:zz,r});
  const inLava=(x,zz,m)=>Z.lava.some(l=>Math.hypot(x-l.x,zz-l.z)<l.r+(m||0));
  // ---------- floor (skip cells over the basins)
  const fl=(x0,z0,x1,z1,m,cf)=>{const nu=Math.max(1,Math.round((x1-x0)/ST)),nv=Math.max(1,Math.round((z1-z0)/ST)),dx=(x1-x0)/nu,dz=(z1-z0)/nv;g.m=m;
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=x0+i*dx,b=z0+j*dz,cx=a+dx/2,cz=b+dz/2;g.quad([a,0,b],[a+dx,0,b],[a+dx,0,b+dz],[a,0,b+dz],cf(cx,cz),[cx,-5,cz]);}};
  fl(-CW,-1,CW,28.5,11,()=>mixC('#3c3330','#4a3f3a',R()));
  fl(-CW,28.5,CW,ZA,14,(x,zz)=>zz>115&&zz<184?mixC('#2a2624','#36302c',R()):mixC('#2e2220','#3c2c26',R()));
  fl(-AW,ZA,AW,L+0.5,14,(x,zz)=>Math.abs(x)<1.8&&zz<392?mixC('#3a1608','#481c0a',R()):mixC('#261c1a','#322522',R()));
  // ---------- lava basins: sunken flowing surface + rock lip
  for(const l of Z.lava){g.m=13;push();T(l.x,0.014,l.z);g.ring(0,l.r+0.05,0,Math.PI*2,LQ?16:36,C('#ffffff'));pop();
    for(let k=0;k<(LQ?8:16);k++){const a=k/(LQ?8:16)*6.28+R()*0.3,rr=l.r+0.2+R()*0.25;g.m=20;push();T(l.x+Math.sin(a)*rr,0.02,l.z+Math.cos(a)*rr);RY(R()*6);SCL(0.45+R()*0.35,0.18+R()*0.22,0.35+R()*0.3);g.sph(1,7,mixC('#2b1d18','#3e2a22',R()),false,0.45);pop();}
    Z.lights.push({x:l.x,y:0.9,z:l.z,c:[1.0,0.42,0.08],r:7+l.r*1.4,fire:0,bi:1.3});}
  // ---------- jagged cave walls
  const wall=(x,zz,w,d,h,c)=>{push();T(x,0,zz);g.m=20;hdBox(g,w,h,d,c,WST,true);pop();};
  for(let zz=0;zz<ZA;zz+=6)for(const s of[-1,1])wall(s*15.1,zz+3,2.2,6,10,mixC('#2e211c','#3a2a24',R()));
  for(let zz=ZA;zz<L;zz+=6)for(const s of[-1,1])wall(s*23.1,zz+3,2.2,6,15,mixC('#2a1e1a','#362722',R()));
  wall(-18.5,ZA,9,2,15,C('#30241f'));wall(18.5,ZA,9,2,15,C('#30241f'));wall(0,L+1,48,2,18,C('#2c201b'));wall(0,-1,32,2,10,C('#3a2c26'));
  const bulge=(s,zz,hw,ymax,n)=>{for(let i=0;i<n;i++){const z0=zz+R()*6,y=R()*ymax,sc=0.7+R()*1.6;g.m=20;push();T(s*(hw+0.15+R()*0.35),y,z0);RY(R()*6);SCL(sc*0.75,sc*(0.8+R()*0.6),sc*1.25);g.sph(1,LQ?6:9,mixC('#2c201b','#433028',R()),false,0.42);pop();
    if(y<2.0&&sc>1.0)Z.cols.push({x:s*(hw-sc*0.5),z:z0,r:sc*0.55});}};
  for(let zz=0;zz<ZA;zz+=6)for(const s of[-1,1])bulge(s,zz,CW,9,LQ?1:3);
  for(let zz=ZA;zz<L;zz+=6)for(const s of[-1,1])bulge(s,zz,AW,13,LQ?1:3);
  // stalactite fringe along the wall tops
  for(let zz=2;zz<L;zz+=LQ?4:1.7)for(const s of[-1,1]){const hw=zz>ZA?AW:CW,top=zz>ZA?15:10,len=0.8+R()*2.6;g.m=20;push();T(s*(hw+0.4-R()*0.6),top-len,zz+R());g.cyl(0.25+R()*0.35,0,len,6,mixC('#2a1e19','#3c2a22',R()),false,false);pop();}
  // ---------- lava falls in wall alcoves (flowing, vertical)
  const fall=(x,zz,s,h,w)=>{g.m=21;push();T(x,0,zz);g.box(0.12,h,w,C('#ffffff'));pop();g.m=13;push();T(x-s*0.9,0.012,zz);g.box(1.8,0.01,w+0.6,C('#ffffff'));pop();
    g.m=20;for(const d of[-1,1]){push();T(x-s*0.15,0,zz+d*(w/2+0.25));SCL(0.7,1,0.5);hdCyl(g,0.3,0.7,h*0.95,7,C('#2e201b'),3,false);pop();}
    Z.lights.push({x:x-s*1.4,y:2.2,z:zz,c:[1.0,0.45,0.1],r:10,bi:1.25});Z.cols.push({x:x-s*0.9,z:zz,r:1.0});};
  for(let zz=18;zz<306;zz+=24)for(const s of[-1,1])fall(s*(CW-0.05),zz,s,9.5,1.5);
  for(const zz of[332,358,384])for(const s of[-1,1])fall(s*(AW-0.05),zz,s,14,2.2);
  // big back-wall falls flanking the throne
  for(const s of[-1,1]){g.m=21;push();T(s*7.5,0,L-0.08);RY(Math.PI/2);g.box(0.14,17,3.0,C('#ffffff'));pop();Z.lights.push({x:s*7.5,y:3,z:L-2,c:[1.0,0.42,0.1],r:13,bi:1.2});}
  // ---------- stalagmites (same spots/collisions as before)
  for(let zz=10;zz<306;zz+=12)for(const s of[-1,1]){const h=3+R()*3;g.m=20;push();T(s*13.2,0,zz+6);hdCyl(g,0.08,0.95,h,8,mixC('#33251f','#4a342a',R()),3);pop();
    push();T(s*13.2+(R()-0.5)*1.2,0,zz+6+(R()-0.5)*1.6);hdCyl(g,0.05,0.45,h*0.5,7,mixC('#33251f','#4a342a',R()),2);pop();Z.cols.push({x:s*13.4,z:zz+6,r:0.9});}
  // ---------- obsidian crystal clusters
  for(let i=0;i<(LQ?16:34);i++){const zz=40+R()*340,hw=zz>ZA?AW:CW,s=R()<0.5?-1:1,x=s*(hw-0.9-R()*1.4);if(inLava(x,zz,1.2))continue;hdCrystal(g,x,zz,0.8+R()*0.9,R()<0.6?C('#26103a'):C('#30101c'),R);
    Z.lights.push({x:x-s*0.5,y:1.2,z:zz,c:[0.7,0.25,1.0],r:4.5,bi:0.7});Z.cols.push({x,z:zz,r:0.7});}
  // ---------- region: ash-knight graveyard (115-184): broken blades, helms, ash cairns
  for(let i=0;i<(LQ?18:44);i++){const zz=118+R()*64,x=(R()*2-1)*11;if(inLava(x,zz,1.0)||Math.abs(x)<2.5)continue;const k=R();g.m=0;
    if(k<0.45){push();T(x,0,zz);RY(R()*6);RZ((R()-0.5)*0.5);g.box(0.12,1.1+R()*0.6,0.04,C('#6e6a68'));T(0,1.1,0);g.box(0.5,0.08,0.08,C('#3e3a38'));pop();}
    else if(k<0.75){push();T(x,0.22,zz);RY(R()*6);RX(0.3);SCL(0.28,0.3,0.3);g.sph(1,8,C('#4a4644'),true);pop();push();T(x,0.02,zz);g.cyl(0.3,0.42,0.12,8,C('#2a2624'),true,true);pop();}
    else{g.m=20;push();T(x,0,zz);hdCyl(g,0.1,0.55,0.9,7,C('#3a3432'),1);pop();Z.cols.push({x,z:zz,r:0.5});}}
  for(let zz=124;zz<182;zz+=14)for(const s of[-1,1]){const x=s*11.6;g.m=12;push();T(x,0,zz);RY(s*0.2);hdBox(g,0.9,1.5,0.3,C('#3e3a38'),0.8,true);T(0,1.5,-0.15);RX(Math.PI/2);g.cyl(0.45,0.45,0.3,10,C('#3e3a38'),true,true);pop();Z.cols.push({x,z:zz,r:0.6});
    g.m=0;push();T(s*13.9,2.5,zz+7);g.box(0.06,3.2,1.1,C('#3a1010'));pop();}
  // ---------- region: lava mine (216-305): charred scaffolds, rails, glowing ore carts
  for(let zz=222;zz<304;zz+=12)for(const s of[-1,1]){g.m=16;push();T(s*12.6,0,zz);hdBox(g,0.5,8,0.5,C('#2a1d16'),1.6,true);pop();
    if(s>0){push();T(0,8,zz);hdBox(g,27,0.45,0.55,C('#2e2018'),1.6);pop();g.m=0;hdChain(g,0,8,6.4,zz,C('#2a2a2e'));g.m=15;push();T(0,5.9,zz);g.cyl(0.15,0.19,0.48,6,C('#ffb060'),true,true);pop();Z.lights.push({x:0,y:5.9,z:zz,c:[1,0.6,0.3],r:8,bi:0.8});}
    Z.cols.push({x:s*12.6,z:zz,r:0.45});}
  g.m=16;for(let zz=218;zz<304;zz+=0.9){push();T(9.2,0.03,zz);g.box(1.7,0.08,0.26,mixC('#2a1d16','#3a281c',R()));pop();}
  g.m=0;for(const dx of[-0.56,0.56]){push();T(9.2+dx,0.09,261);g.box(0.08,0.12,86,C('#6b6f78'));pop();}
  for(const cz of[232,270,298]){g.m=16;push();T(9.2,0.42,cz);hdBox(g,1.4,0.85,2.0,C('#3a281c'),1.0);pop();g.m=0;
    for(const wx of[-0.62,0.62])for(const wz of[-0.6,0.6]){push();T(9.2+wx,0.3,cz+wz);RZ(Math.PI/2);T(0,-0.06,0);g.cyl(0.24,0.24,0.12,10,C('#26262a'));pop();}
    g.m=14;push();T(9.2,1.25,cz);SCL(0.65,0.38,0.95);g.sph(1,8,C('#4a2a1c'),false,0.5);pop();Z.lights.push({x:9.2,y:1.6,z:cz,c:[1,0.45,0.1],r:4.5,bi:0.9});Z.cols.push({x:9.2,z:cz-0.7,r:0.9},{x:9.2,z:cz+0.7,r:0.9});}
  // ---------- arena: basalt column clusters (same spots), braziers, infernal throne
  for(let zz=318;zz<396;zz+=13)for(const s of[-1,1]){g.m=20;for(let k=0;k<5;k++){const a=k/5*6.28+R(),rr=k?0.75:0,h=k?7+R()*5:12;push();T(s*20.4+Math.sin(a)*rr,0,zz+Math.cos(a)*rr);hdCyl(g,0.55,0.62,h,6,mixC('#262022','#342a2c',R()),Math.ceil(h/2.2),false);pop();}
    Z.cols.push({x:s*20.4,z:zz,r:1.3});g.m=0;push();T(s*19.0,4.5,zz);g.box(0.5,0.3,0.3,C('#3a2a20'));pop();Z.lights.push({x:s*19,y:5,z:zz,c:[1,0.45,0.1],r:12,fire:1,br:1.3});}
  for(const[x,zz]of[[-9,330],[9,330],[-9,380],[9,380]]){g.m=20;push();T(x,0,zz);hdCyl(g,0.45,0.7,1.2,8,C('#2a2224'),1,false);T(0,1.2,0);g.m=0;g.cyl(1.0,0.55,0.5,12,C('#3a3032'),true,true);T(0,0.48,0);g.m=13;g.cyl(0.85,0.85,0.05,12,C('#ffffff'),true,false);pop();
    Z.lights.push({x,y:2.6,z:zz,c:[1.0,0.35,0.05],r:15,fire:2,br:1.2});Z.cols.push({x,z:zz,r:0.85});}
  {const OB=C('#140c10'),GL=C('#ff7a1a');g.m=20;push();T(0,0,395);hdBox(g,13,0.6,5.4,C('#1e1618'),1.2,true);T(0,0.6,0.2);hdBox(g,9,0.6,4,C('#241a1c'),1.2);pop();
    g.m=13;push();T(0,1.205,392.6);g.box(9.2,0.01,0.25,C('#ffffff'));pop();push();T(0,0.605,392.35);g.box(13.2,0.01,0.22,C('#ffffff'));pop();
    g.m=0;push();T(0,1.2,395.6);g.box(3.4,1.4,2.0,OB);T(0,1.4,0.75);g.box(3.4,5.6,0.5,OB);
    for(let k=-2;k<=2;k++){push();T(k*0.65,5.6,0);g.cyl(0,0.22,1.0+(2-Math.abs(k))*0.9,5,OB,true,false);pop();}
    g.m=15;for(const s of[-1,1]){push();T(s*1.62,0,-0.05);g.box(0.06,5.6,0.52,GL);pop();}push();T(0,5.55,-0.05);g.box(3.3,0.06,0.52,GL);pop();pop();
    hdSkull(g,0,5.6,395.95,Math.PI,2.3);Z.lights.push({x:0,y:4,z:393.5,c:[1.0,0.4,0.1],r:8,bi:0.8});}
  if(kitOn()){for(let zz=30;zz<300;zz+=30)for(const s of[-1,1]){const x=s*12.4;if(inLava(x,zz+5,1))continue;kit(zz%60?'rubble_half':'sword_shield',x,zz+5,s>0?-Math.PI/2:Math.PI/2,zz%60?0.7:1.1,zz%60?0:0.8);}
    kit('banner_triple_red',0,399.4,Math.PI,1.7);kit('chest_gold',4.6,391.5,Math.PI,1.0);kit('rubble_large',-15,335,0.4,0.8);kit('rubble_large',15,385,2.7,0.8);kit('crates_stacked',-12.4,22.8,0.3,0.5);kit('barrel_large',12.6,4.5,0,0.5);kit('keg',-12,4,0,0.5);}
  // ---------- forward base camp (same layout)
  g.m=-1;palisade(g,-14.4,-4.4,28.8);palisade(g,4.4,14.4,28.8);for(let x=4.4;x<=14.4;x+=1){Z.cols.push({x,z:28.8,r:0.5},{x:-x,z:28.8,r:0.5});}
  pennant(g,-4.6,28.6,4,'#ff6d00');pennant(g,4.6,28.6,4,'#ff6d00');pennant(g,-10,10,3.4,'#b71c1c');
  tent(g,-9,8,1.1,'#5d4037');tent(g,9.5,13.5,1.2,'#4e342e');tent(g,10,20.5,1.4,'#7a1c1c');Z.cols.push({x:-9,z:8,r:2},{x:9.5,z:13.5,r:2.2},{x:10,z:20.5,r:2.5});
  questBoard(g,5.6,25.2,-Math.PI/2);Z.cols.push({x:5.6,z:24.2,r:0.25},{x:5.6,z:26.2,r:0.25});
  push();T(-7.6,0,23.4);g.box(1.8,0.95,0.7,C('#8d6e63'));T(0,0.95,0);g.box(1.9,0.08,0.8,C('#5d4037'));pop();Z.cols.push({x:-7.4,z:23.4,r:0.7});
  push();T(-2,0,13);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;push();T(Math.sin(a)*0.7,0.1,Math.cos(a)*0.7);g.sph(0.22,5,C('#5f5f66'));pop();}pop();Z.cols.push({x:-2,z:13,r:0.9});
  Z.lights.push({x:-2,y:1,z:13,c:[1.0,0.55,0.2],r:11,fire:2,bi:0.8});
  g.m=7;push();T(3.6,0.02,9);g.ring(1.0,1.3,0,Math.PI*2,24,C('#7c4dff'));pop();g.m=-1;
  for(const[x,zz]of[[-12,24],[-12.4,25.4],[12,4],[-4,4]]){push();T(x,0,zz);g.box(1,1,1,C('#6d4c41'));pop();Z.cols.push({x,z:zz,r:0.7});}
  for(const[lx,lz]of[[-4.4,28.2],[4.4,28.2]]){g.m=15;push();T(lx,3.2,lz);g.cyl(0.14,0.18,0.42,6,C('#ffc46b'),true,true);pop();Z.lights.push({x:lx,y:3.2,z:lz,c:[1.0,0.7,0.35],r:7,bi:0.9});}
  const PL=[[6,75,3,3,1.4],[-6,120,3,4,1.3],[5,200,4,3,1.6],[-6,250,3,3,1.5],[-15,356,4,4,1.6],[15,362,4,4,1.6]];
  for(const[x,zz,w,d,h]of PL){g.m=20;push();T(x,0,zz);hdBox(g,w,h,d,C('#2e2220'),1.0,true);T(0,h,0);g.m=14;hdBox(g,w+0.12,0.1,d+0.12,C('#3a2a24'),1.0);pop();Z.plats.push({x,z:zz,w,d,h});}
  Z.lights.push({x:0,y:2,z:z.portal.z,c:[0.3,1.0,0.5],r:12});
  hdFinish(g,{rs:1,cap:3.4});
  Z.fogA=lin('#3a1408');Z.fogB=lin('#0e0403');Z.fogR=[12,64];Z.L_dir=nrm([0.2,0.95,0.25]);Z.L_c=[0.3,0.15,0.09];Z.sky=[0.13,0.06,0.035];Z.gnd=[0.06,0.028,0.02];Z.expo=2.5;Z.stars=0;
  Z.bkK=1;Z.bkF=1;Z.hdAmb={c:['#ffb74d','#ff7043','#ffcc80'],h:3,v:0.006,l:150,s:0.07,g:-0.0012};
}

// ---- v29 moon shrine: bamboo groves, mossy flagstones, proper torii, toro lanterns, honden with tiled roof
function hdTorii(g,x,z,s){const RED=C('#a8161a'),BLK=C('#151416');push();T(x,0,z);SCL(s,s,s);g.m=0;
  for(const sx of[-1,1]){push();T(sx*2.6,0,0);RZ(-sx*0.03);g.cyl(0.24,0.3,4.6,14,RED,true,true);pop();push();T(sx*2.6,0,0);g.cyl(0.36,0.36,0.42,14,BLK,true,true);pop();}
  push();T(0,3.35,0);g.box(6.6,0.3,0.34,RED);pop();
  push();T(0,4.0,0);g.box(0.32,0.62,0.22,RED);pop();push();T(0,3.82,-0.13);g.box(0.9,0.62,0.05,BLK);pop();
  const seg=14;for(let i=0;i<seg;i++){const u0=i/seg*2-1,u1=(i+1)/seg*2-1,y0=4.58+Math.pow(Math.abs(u0),2.4)*0.42,y1=4.58+Math.pow(Math.abs(u1),2.4)*0.42,xa=u0*4.3,xb=u1*4.3;
    const len=Math.hypot(xb-xa,y1-y0),ang=Math.atan2(y1-y0,xb-xa);push();T((xa+xb)/2,(y0+y1)/2,0);RZ(ang);T(0,-0.19,0);g.box(len+0.02,0.38,0.58,RED);T(0,0.38,0);g.box(len+0.02,0.17,0.66,BLK);pop();}
  pop();}
function hdToro(g,x,z,s){const ST1=C('#7c808a'),ST2=C('#6c7079');push();T(x,0,z);SCL(s,s,s);g.m=12;g.cyl(0.42,0.5,0.28,8,ST2,true,true);T(0,0.28,0);g.cyl(0.3,0.38,0.14,8,ST1,true,true);T(0,0.14,0);
  g.cyl(0.13,0.16,0.85,8,ST1,true,true);T(0,0.85,0);g.cyl(0.36,0.24,0.14,6,ST2,true,true);T(0,0.14,0);
  g.m=12;for(let k=0;k<4;k++){push();RY(k*Math.PI/2+Math.PI/4);T(0.26,0,0);g.box(0.08,0.42,0.08,ST1);pop();}
  g.m=15;push();T(0,0.04,0);g.box(0.34,0.34,0.34,C('#ffb35a'));pop();
  g.m=12;push();T(0,0.42,0);RY(Math.PI/4);g.cyl(0,0.66,0.34,4,ST2,true,false);pop();push();T(0,0.42,0);RY(Math.PI/4);g.cyl(0.62,0.66,0.07,4,ST1,true,false);pop();
  push();T(0,0.74,0);g.sph(0.1,8,ST1,true);pop();pop();}
function hdBamboo(g,x,z,h,lean,R,LQ){const nb=LQ?2:Math.max(3,Math.round(h/2.6)),r=0.07+R()*0.05;push();T(x,0,z);RZ(lean[0]);RX(lean[1]);g.m=19;
  hdCyl(g,r*0.82,r,h,LQ?5:7,mixC('#4f7d3a','#6f9a48',R()),nb,true);
  if(!LQ){g.m=4;const lc=mixC('#2f5a26','#4a7a32',R());for(let k=0;k<6;k++){const y=h*(0.55+R()*0.45),a=R()*6.28,l=0.5+R()*0.6;push();T(0,y,0);RY(a);RZ(0.9+R()*0.5);
      const p0=g.p(0,0,0),p1=g.p(-0.06,l*0.5,0.06),p2=g.p(0,l,0),p3=g.p(0.06,l*0.5,-0.06),nn=[0,1,0];g.triN(p0,p1,p2,nn,nn,nn,lc);g.triN(p0,p2,p3,nn,nn,nn,lc);pop();}}
  pop();}
function buildShrineHD(z){
  const g=new GB();mReset();const R=seeded(77);Z.cols=[];Z.plats=[];Z.lights=[];Z.kit=[];Z.beams=[];
  LQ_BUILD=gfxLevel().hq===0;const LQ=LQ_BUILD,ST=LQ?3:1.4,L=z.L;
  g.m=0;g.quad([-70,-0.03,-20],[70,-0.03,-20],[70,-0.03,L+30],[-70,-0.03,L+30],C('#0a1018'),[0,-1,0]);
  // ---------- ground: moss & grass; courtyard flagstones
  const court=(x,zz)=>Math.hypot(x,zz-120)<15.2;
  {const nu=Math.round(56/ST),nv=Math.round((L+12)/ST),dx=56/nu,dz=(L+12)/nv;
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=-28+i*dx,b=-4+j*dz,cx=a+dx/2,cz=b+dz/2;if(Math.abs(cx)>z.hw(cz)+7)continue;const isC=court(cx,cz);g.m=isC?11:1;
      const n=fbm2(cx*0.13,cz*0.13);const col=isC?mixC('#5a5e6a','#6a6e7a',R()):(Math.abs(cx)>z.hw(cz)-0.5?mixC('#1c2a1c','#243424',n):mixC('#26402a','#335536',n));
      g.quad([a,0,b],[a+dx,0,b],[a+dx,0,b+dz],[a,0,b+dz],col,[cx,-5,cz]);}}
  g.m=7;push();T(0,0.02,120);g.ring(14.6,15.4,0,Math.PI*2,56,C('#8d8f9a'));pop();push();T(0,0.025,120);g.ring(5.2,5.6,0,Math.PI*2,40,C('#9fa3b5'));pop();
  // stepping-stone path (mossy flagstones)
  g.m=11;for(let zz=4;zz<104;zz+=1.15){const w=1.6+0.5*hn(zz),ox=Math.sin(zz*0.7)*0.1;push();T(ox,0,zz);RY(hn(zz*3)*0.2-0.1);hdBox(g,w,0.06,0.95,mixC('#5e626e','#727684',hn(zz*1.7)),2,true);pop();}
  // grass tufts + flowers off the path
  if(!LQ){const UP=[0,1,0];g.m=8;for(let i=0;i<3600;i++){const zz=-2+R()*(L+2),hw=z.hw(zz)+3,x=(R()*2-1)*hw;if(Math.abs(x)<1.9&&zz<106)continue;if(court(x,zz)&&Math.hypot(x,zz-120)>2)continue;if(Math.hypot(x,zz-141)<9)continue;
      const base=mixC('#1f3a1c','#2c4d24',R()),tip=mixC('#5f8a3e','#86ad58',R());const nb=3+(R()*3|0);for(let k=0;k<nb;k++){const a=R()*6.28,h=0.25+R()*0.45,w=0.04;const ox=x+(R()-0.5)*0.35,oz=zz+(R()-0.5)*0.35;
        const p0=[ox-Math.cos(a)*w,0,oz-Math.sin(a)*w],p1=[ox+Math.cos(a)*w,0,oz+Math.sin(a)*w],p2=[ox+(R()-0.5)*0.15,h,oz+(R()-0.5)*0.15];g.triN(p0,p1,p2,UP,UP,UP,base,base,tip);}}
    for(let i=0;i<260;i++){const zz=R()*L,hw=z.hw(zz)+2,x=(R()*2-1)*hw;if(Math.abs(x)<2.2&&zz<106)continue;if(court(x,zz))continue;flowerTuft(g,x,zz,R,pick(['#b39ddb','#90caf9','#f8bbd0','#fff59d']));}}
  // ---------- bamboo groves + rock cliffs as the walls
  for(let zz=-4;zz<L+6;zz+=LQ?1.6:0.55)for(const s of[-1,1]){const hw=z.hw(zz);const rows=LQ?1:3;for(let rr=0;rr<rows;rr++){if(R()<0.25)continue;const x=s*(hw+0.9+rr*1.3+R()*1.1),h=8+R()*7;hdBamboo(g,x,zz+R()*0.5,h,[s*(R()*0.06),(R()-0.5)*0.05],R,LQ);}}
  for(let zz=-4;zz<L+6;zz+=3.2)for(const s of[-1,1]){const hw=z.hw(zz)+5.2+R()*1.5;g.m=20;push();T(s*hw,0,zz);SCL(1.6+R(),1,1.6);hdCyl(g,1.0,1.9,7+R()*6,8,mixC('#1e2430','#2a3140',R()),3,false);pop();}
  for(let zz=0;zz<L;zz+=LQ?6:2.4)for(const s of[-1,1]){const hw=z.hw(zz)+0.4;if(R()<0.6){g.m=20;push();T(s*(hw+R()*0.5),0,zz+R()*2);RY(R()*6);SCL(0.6+R()*0.7,0.35+R()*0.4,0.5+R()*0.6);g.sph(1,LQ?6:8,mixC('#3a4048','#4a525a',R()),false,0.4);pop();}}
  g.m=20;push();T(0,0,L+2);hdBox(g,48,13,3,C('#1c2230'),2.5);pop();push();T(0,0,-4);hdBox(g,20,8,2,C('#1c2230'),2.5);pop();
  // ---------- torii gates (same spots) and lanterns
  for(const tz of[13,39,69,99]){hdTorii(g,0,tz,1);for(const s of[-1,1])Z.cols.push({x:s*2.6,z:tz,r:0.4});
    g.m=0;push();T(0,2.92,tz);for(let k=-3;k<=3;k++){push();T(k*0.75,0,0);g.box(0.08,0.38,0.02,C('#f2efe4'));pop();}pop();}
  for(let zz=9;zz<98;zz+=9)for(const s of[-1,1]){const x=s*3.4;hdToro(g,x,zz,1);Z.cols.push({x,z:zz,r:0.42});Z.lights.push({x,y:1.45,z:zz,c:[1.0,0.62,0.3],r:5.5,br:1.35,bi:1.15});}
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2+0.39,x=Math.sin(a)*13.2,zz=120+Math.cos(a)*13.2;if(zz>131&&Math.abs(x)<7)continue;hdToro(g,x,zz,1.25);Z.cols.push({x,z:zz,r:0.5});Z.lights.push({x,y:1.8,z:zz,c:[1.0,0.6,0.28],r:7,br:1.3,bi:1.1});}
  // ---------- honden (shrine hall) on its platform (same footprint)
  {g.m=12;push();T(0,0,141);hdBox(g,16,1.2,9,C('#5b5f6b'),1.2,true);pop();for(let k=0;k<4;k++){push();T(0,0,136.2-k*0.55);hdBox(g,6,1.2-k*0.3,0.6,C('#6b6f7b'),1.2,true);pop();}
    const RED=C('#8e1616'),WD=C('#4a3222'),PL=C('#e6dfcc');
    for(const[x,zz]of[[-6.5,137.5],[6.5,137.5],[-6.5,144.5],[6.5,144.5],[-2.4,137.5],[2.4,137.5]]){g.m=0;push();T(x,1.2,zz);g.cyl(0.26,0.3,4.1,12,RED,true,true);pop();push();T(x,1.2,zz);g.cyl(0.36,0.36,0.25,12,C('#2a2a2e'),true,true);pop();Z.cols.push({x,z:zz,r:0.4});}
    g.m=18;push();T(0,1.2,144.2);hdBox(g,13,4.0,0.3,PL,1);pop();for(const s of[-1,1]){push();T(s*6.4,1.2,141);hdBox(g,0.3,4.0,6,PL,1);pop();}
    g.m=16;for(const y of[1.2,3.0,5.0]){push();T(0,y,144.0);g.box(13.2,0.22,0.36,WD);pop();for(const s of[-1,1]){push();T(s*6.25,y,141);g.box(0.36,0.22,6.2,WD);pop();}}
    for(let k=-5;k<=5;k+=1.25){push();T(k,1.2,143.98);g.box(0.12,3.9,0.3,WD);pop();}
    g.m=0;push();T(0,1.2,143.8);g.box(2.4,2.8,0.12,C('#2e1e16'));pop();push();T(0,1.2,136.9);g.box(2.2,0.9,1.0,C('#5a3a26'));T(0,0.9,0);g.box(2.4,0.08,1.1,C('#3a2418'));pop();
    g.m=0;push();T(0,4.55,137.3);for(let k=0;k<24;k++){const u=k/23*2-1;push();T(u*5.5,-Math.cos(u*1.5)*0.35,0);RZ(Math.PI/2);g.cyl(0.13,0.13,0.5,7,C('#d8c48a'),false,true);pop();}pop();
    for(let k=-2;k<=2;k++){push();T(k*2.1,3.85,137.3);g.box(0.24,0.5,0.03,C('#fbfaf4'));pop();}
    g.m=15;for(const s of[-1,1]){push();T(s*4.2,3.2,137.1);g.cyl(0.32,0.32,0.62,10,C('#ff6d3a'),true,true);pop();Z.lights.push({x:s*4.2,y:3.5,z:136.6,c:[1.0,0.5,0.25],r:6,bi:1.1});}
    g.m=16;push();T(0,5.2,141);hdBox(g,15.6,0.45,9.6,WD,1.5);pop();
    g.m=17;const roof=(w0,d0,h,y0,col)=>{const n=8;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,cv=t=>Math.pow(t,1.6);const w=t=>w0*(1-t*0.62),d=t=>d0*(1-t*0.75),y=t=>y0+cv(t)*h;
        const P=(t,sx,sz)=>[sx*w(t)/2,y(t),141+sz*d(t)/2];const q=(a,b,c2,d2)=>g.quad(a,b,c2,d2,col,[0,y0+h*0.3,141]);
        q(P(t0,-1,-1),P(t0,1,-1),P(t1,1,-1),P(t1,-1,-1));q(P(t0,-1,1),P(t0,1,1),P(t1,1,1),P(t1,-1,1));q(P(t0,-1,-1),P(t0,-1,1),P(t1,-1,1),P(t1,-1,-1));q(P(t0,1,-1),P(t0,1,1),P(t1,1,1),P(t1,1,-1));}};
    roof(19.5,13.5,3.4,5.65,C('#2b2f3a'));
    g.m=0;push();T(0,9.05,141);g.box(7.6,0.42,0.5,C('#1e2028'));pop();for(const s of[-1,1]){push();T(s*3.8,9.05,141);RZ(-s*0.5);g.box(0.3,1.0,0.5,C('#1e2028'));pop();push();T(s*9.4,5.75,136.5);RZ(s*0.5);g.box(0.2,0.6,0.2,C('#c9a03a'));pop();}
    Z.plats.push({x:0,z:141,w:16,d:9,h:1.2});}
  // altar, sakura trunk, grave, ruined foundations (same spots)
  g.m=12;push();T(SH_ALT[0],0,SH_ALT[1]);hdBox(g,2.4,0.9,1.4,C('#7b7f8b'),0.8,true);T(0,0.9,0);hdBox(g,2.7,0.14,1.6,C('#9a9eaa'),0.8);pop();Z.cols.push({x:SH_ALT[0],z:SH_ALT[1],r:1.1});
  {const[x,zz]=SH_SAK;g.m=3;push();T(x,0,zz);g.cyl(0.55,0.95,3.2,11,C('#3e2a22'),true,true,0.15);T(0,3.0,0);RZ(0.5);g.cyl(0.25,0.45,3.2,8,C('#3e2a22'),true,true);pop();push();T(x,3,zz);RZ(-0.6);g.cyl(0.22,0.42,3.4,8,C('#3e2a22'),true,true);pop();push();T(x,3.1,zz);RX(0.6);g.cyl(0.2,0.38,3,8,C('#3e2a22'),true,true);pop();
    for(let k=0;k<6;k++){const a=k/6*6.28;push();T(x+Math.sin(a)*0.9,0,zz+Math.cos(a)*0.9);RY(a);RZ(1.2);g.cyl(0.05,0.2,1.3,5,C('#3a281f'),true,true);pop();}
    g.m=0;push();T(x,1.6,zz);g.cyl(1.0,1.0,0.16,16,C('#d8c48a'),false,true);pop();Z.cols.push({x,z:zz,r:1.1});}
  {const[x,zz]=SH_GRAVE;g.m=12;push();T(x,0,zz);hdBox(g,1.3,0.25,0.9,C('#6b6f7b'),0.8,true);T(0,0.25,0);hdBox(g,0.55,1.25,0.32,C('#8a8e9a'),0.5);pop();Z.cols.push({x,z:zz,r:0.6});}
  for(const[x,zz,r]of SH_H){push();T(x,0,zz);RY(r);g.m=12;for(const[a,b,w,d]of[[0,-2,5.4,0.35],[0,2,5.4,0.35],[-2.6,0,0.35,4.2],[2.6,0,0.35,4.2]]){push();T(a,0,b);hdBox(g,w,0.45,d,C('#3a3d47'),1,true);pop();}pop();Z.cols.push({x,z:zz,r:2.4});}
  Z.lights.push({x:0,y:4,z:120,c:[0.45,0.55,1.0],r:22,bi:0.55},{x:0,y:3,z:60,c:[0.4,0.5,0.95],r:20,bi:0.5});
  hdFinish(g,{rs:1,cap:3});
  Z.fogA=lin('#2a3766');Z.fogB=lin('#050816');Z.fogR=[18,80];Z.L_dir=nrm([0.1,0.55,0.83]);Z.L_c=[0.62,0.72,1.18];Z.sky=[0.07,0.085,0.17];Z.gnd=[0.03,0.032,0.045];Z.expo=2.05;Z.stars=1;
  Z.bkK=1;Z.bkF=0;}

// ---- v29 town & forest: half-timber houses, ashlar walls/towers, iron lamps, night-glow windows, mossy rocks, sun shafts, fireflies
function hdTownMat(c){const r=c[0],g=c[1],b=c[2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx>0?(mx-mn)/mx:0;
  if(r>0.9&&g>0.6&&b>0.4&&b<0.8&&s>0.18&&mx>0.95)return 22;
  if(s<0.22&&mx>0.74&&r>=b)return 18;
  if(s<0.2&&mx>=0.3&&mx<=0.74)return 12;
  if(r>=g&&g>=b&&mx<0.62&&s>=0.2)return 16;
  if(mx>0.55&&s<0.66)return 18;
  if(g>=r&&g>b)return 0;
  return hdTownMat0(c);}
var hdTownMat0=null;
{const _bt=buildTown;buildTown=function(g,R){if(!window.KHD)return _bt(g,R);hdTownMat0=autoMat;autoMat=hdTownMat;try{_bt(g,R);}finally{autoMat=hdTownMat0;}};}
{const _tH=tHouse;tHouse=function(g,x,z,rot,w,d,h,roofc){if(!window.KHD)return _tH(g,x,z,rot,w,d,h,roofc);const pm=g.m;
  const sd=hn(x*3.1+z*7.7),PL=mixC('#ece2cc','#e2d4b8',sd),BM=C('#3a2618'),RF=C(roofc||'#8a3a26'),SH=C(['#2e5e3a','#2f4f7a','#7a2e2a','#4a5a2a'][(sd*4)|0]);
  push();T(x,0,z);RY(rot);g.m=12;hdBox(g,w+0.4,0.6,d+0.4,C('#6e6a63'),1.2,true);push();T(0,0.6,0);g.m=18;hdBox(g,w,h,d,PL,1.2);pop();const H=0.6+h;
  g.m=16;for(const sx of[-1,1])for(const sz of[-1,1]){push();T(sx*(w/2+0.02),0.6,sz*(d/2+0.02));g.box(0.24,h,0.24,BM);pop();}
  for(const yy of[0.62,0.6+h*0.52,H-0.14]){for(const sz of[-1,1]){push();T(0,yy,sz*(d/2+0.04));g.box(w+0.1,0.15,0.08,BM);pop();}for(const sx of[-1,1]){push();T(sx*(w/2+0.04),yy,0);g.box(0.08,0.15,d+0.1,BM);pop();}}
  for(const sz of[-1,1])for(const s of[-1,1]){push();T(s*w*0.3,0.6+h*0.52,sz*(d/2+0.05));RZ(s*0.8);T(0,-h*0.3,0);g.box(0.1,h*0.6,0.05,BM);pop();}
  const rh=Math.min(w,d+1)*0.46,half=w/2+0.4,ang=Math.atan2(rh,w/2),angR=Math.atan2(rh,half),len=Math.hypot(rh,half)+0.45;
  for(const sz of[-1,1]){const zz=sz*(d/2+0.01);g.m=18;g.tri(g.p(-w/2,H,zz),g.p(w/2,H,zz),g.p(0,H+rh,zz),PL,g.p(0,H+rh*0.3,0));
    g.m=16;push();T(0,H,zz+sz*0.03);g.box(0.12,rh*0.92,0.06,BM);pop();for(const s of[-1,1]){push();T(s*w/4,H+rh/2-0.05,zz+sz*0.04);RZ(-s*ang);g.box(Math.hypot(rh,w/2)+0.1,0.12,0.06,BM);pop();}
    g.m=22;push();T(0,H+rh*0.3,zz+sz*0.05);g.box(0.5,0.55,0.04,C('#ffcf7a'));pop();}
  g.m=17;for(const s of[-1,1]){push();T(s*half/2,H+rh/2+0.02,0);RZ(-s*angR);T(0,-0.1,0);hdBox(g,len,0.2,d+0.95,RF,1.6);pop();}
  g.m=16;push();T(0,H+rh+0.02,0);g.box(0.3,0.24,d+1.0,BM);pop();
  g.m=12;push();T(w*0.26,H+rh*0.35,-d*0.18);hdBox(g,0.7,rh*0.95+0.6,0.7,C('#76706a'),0.8);T(0,rh*0.95+0.6,0);g.box(0.86,0.14,0.86,C('#5a5650'));pop();
  g.m=16;push();T(0,0.6,d/2+0.05);g.box(1.15,2.0,0.08,C('#4a2c18'));pop();push();T(0,2.6,d/2+0.05);g.box(1.45,0.16,0.14,BM);pop();
  g.m=0;push();T(0.36,1.45,d/2+0.11);g.sph(0.055,6,C('#c9a24a'),true);pop();
  g.m=22;push();T(0,2.95,d/2+0.18);g.box(0.2,0.26,0.2,C('#ffd27a'));pop();
  const win=(px,pz,face,fl)=>{push();T(px,1.35,pz);if(face)RY(face);g.m=22;g.box(0.72,0.8,0.05,C('#ffcf7a'));g.m=16;push();T(0,0,0.03);g.box(0.08,0.8,0.04,BM);pop();push();T(0,0.36,0.03);g.box(0.72,0.07,0.04,BM);pop();
    push();T(0,-0.06,0.04);g.box(0.84,0.08,0.1,BM);pop();for(const s of[-1,1]){push();T(s*0.52,0,0.03);g.box(0.3,0.86,0.05,SH);pop();}
    if(fl){push();T(0,-0.2,0.12);g.box(0.8,0.18,0.22,C('#5a3a24'));pop();g.m=4;for(let k=0;k<5;k++){push();T(-0.3+k*0.15,-0.02,0.12);g.sph(0.08,6,C(['#e57373','#fff176','#ba68c8','#f8bbd0','#ffb74d'][(k+((sd*9)|0))%5]),true);pop();}}pop();};
  for(const s of[-1,1]){win(s*w*0.3,d/2+0.02,0,1);win(s*w*0.3,-d/2-0.02,Math.PI,0);}
  for(const s of[-1,1])win(s*(w/2+0.02),0,s*Math.PI/2,0);
  pop();g.m=pm;};}
{const _sw=stoneWall;stoneWall=function(g,x1,z1,x2,z2,h){if(!window.KHD)return _sw(g,x1,z1,x2,z2,h);const pm=g.m,dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);push();T((x1+x2)/2,0,(z1+z2)/2);RY(Math.atan2(dx,dz));
  g.m=12;hdBox(g,1.2,0.5,L,C('#6a665e'),1.4,true);hdBox(g,0.95,h,L,C('#8a857b'),1.4,true);push();T(0,h,0);hdBox(g,1.1,0.22,L,C('#77726a'),1.6);pop();
  for(let i=0.45;i<L;i+=1.25){push();T(0,h+0.22,-L/2+i);hdBox(g,1.0,0.6,0.62,C('#8f8a80'),1);pop();}
  for(let i=1.2;i<L-0.6;i+=3.6){for(const s of[-1,1]){push();T(s*0.62,0,-L/2+i);hdBox(g,0.3,h*0.85,0.7,C('#7c776e'),1.2,true);pop();}}
  pop();g.m=pm;};}
{const _st=stoneTower;stoneTower=function(g,x,z,r,h,banner){if(!window.KHD)return _st(g,x,z,r,h,banner);const pm=g.m;push();T(x,0,z);g.m=12;
  g.cyl(r*1.25,r*1.35,0.6,16,C('#6a665e'),true,true);push();T(0,0.6,0);hdCyl(g,r,r*1.1,h-0.6,16,C('#8a857b'),Math.ceil(h/1.6));pop();
  T(0,h,0);g.cyl(r*1.28,r*1.05,0.45,16,C('#77726a'),true,true);T(0,0.45,0);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;push();T(Math.sin(a)*r*1.12,0,Math.cos(a)*r*1.12);RY(a);hdBox(g,0.42,0.6,0.32,C('#8f8a80'),1);pop();}
  g.m=17;push();T(0,0.55,0);g.cyl(0,r*1.4,r*2.4,16,banner?mixC('#3a3f4a','#4a3a36',0.5):C('#3a3f4a'),true,true);pop();
  g.m=0;push();T(0,0.55+r*2.4,0);g.sph(0.12,8,C('#c9a24a'),true);pop();
  g.m=22;for(let i=0;i<3;i++){const a=i/3*Math.PI*2+0.4;push();T(Math.sin(a)*(r*1.0+0.06),-h*0.42,Math.cos(a)*(r*1.0+0.06));RY(a);g.box(0.3,0.7,0.05,C('#ffcf7a'));pop();}
  if(banner){g.m=0;push();T(0,r*2.4+0.55,0);g.box(0.06,1.4,0.06,C('#3e2723'));T(0.42,0.9,0);g.box(0.84,0.48,0.03,C(banner));pop();}
  pop();g.m=pm;};}
{const _lp=lampPost;lampPost=function(g,x,z,h){if(!window.KHD)return _lp(g,x,z,h);h=h||3;const pm=g.m,IR=C('#232428');push();T(x,0,z);g.m=0;
  g.cyl(0.2,0.26,0.35,10,IR,true,true);push();T(0,0.35,0);g.cyl(0.07,0.1,h-0.35,8,IR,true,true);pop();push();T(0,h*0.55,0);g.cyl(0.11,0.11,0.12,8,IR,true,true);pop();
  T(0,h,0);g.cyl(0.24,0.12,0.08,8,IR,true,true);T(0,0.08,0);for(let k=0;k<4;k++){push();RY(k*Math.PI/2+Math.PI/4);T(0.2,0,0);g.box(0.04,0.46,0.04,IR);pop();}
  g.m=22;g.cyl(0.16,0.13,0.44,8,C('#ffd27a'),true,true);g.m=0;T(0,0.46,0);g.cyl(0,0.3,0.28,8,IR,true,true);T(0,0.28,0);g.sph(0.05,6,IR,true);pop();g.m=pm;
  Z.lights.push({x,y:h+0.25,z,c:[1.0,0.74,0.38],r:8,br:1.25});Z.cols.push({x,z,r:0.22});};}
function hdForestFX(z){Z.beams=[];const R=seeded(5);const L=Z.L_dir||[-0.55,0.5,0.67];
  for(let i=0;i<18;i++){const zz=44+R()*(z.L-60),x=(R()*2-1)*(z.hw(zz)-6);const len=16,ex=x,ey=0,ez=zz;const sx=ex+L[0]*len,sy=ey+L[1]*len,sz=ez+L[2]*len;
    const dx=ex-sx,dy=ey-sy,dz=ez-sz,ln=Math.hypot(dx,dy,dz);Z.beams.push({x:sx,y:sy,z:sz,ex,ey,len:ln,w:1.6+R()*1.6,col:'#fff1c4',a:0.045,pitch:Math.acos(-dy/ln),yaw:Math.atan2(-dx,-dz),day:1,mote:'#fff7d6'});}}
// night fireflies in the forest/town, drifting motes in the day
{const _ha=hdAmb;hdAmb=function(){_ha();if(!Z||Z.theme!=='forest'||SHMODE||!window.KHD)return;const d=(window.__FU&&window.__FU.EC&&window.__FU.EC.day)||0;
  if(d<0.5&&frame%4===0){const x=CAM.tx+rand(-12,12),z=CAM.tz+rand(-4,22);if(Math.abs(x)<(Z.hw(z)||30)+4)parts.push({x,y:rand(0.4,2.6),z,vx:rand(-0.008,0.008),vy:rand(-0.004,0.006),vz:rand(-0.008,0.008),l:180,ml:180,c:C(pick(['#d4ff6a','#f6ff9a','#b8ff80'])),s:0.07,g:0});}};}

// ---- v29c forest dressing: wildflower meadows, fallen logs & stumps, glowing mushroom groves, mossy ruins, wolf-king den, rune stone circle, path pebbles
function hdForestDeco(g,z){const R=seeded(919),LQ=LQ_BUILD,UP=[0,1,0],pm=g.m;
  const PLs=[[6,70],[-7,96],[8,150],[-6,178],[5,232],[-8,262],[12,315],[-13,338]];
  const px=zz=>Math.sin(zz*0.05)*3;
  const ok=(x,zz,m)=>{if(zz<38||zz>366)return false;if(Math.abs(x)>z.hw(zz)-0.5)return false;if(Math.abs(x-px(zz))<3.4+m)return false;
    if(Z.ponds.some(p=>Math.hypot(x-p.x,zz-p.z)<p.r+1.2+m))return false;if(PLs.some(p=>Math.hypot(x-p[0],zz-p[1])<3.2+m))return false;
    if(Math.hypot(x-14.4,zz-240.5)<3.6+m||Math.hypot(x+21,zz-332)<4.6+m)return false;if(Math.abs(zz-374)<6)return false;return true;};
  const spot=(a,b,m,side)=>{for(let t=0;t<30;t++){const zz=a+R()*(b-a),hw=z.hw(zz)-1,x=side?side*(4+R()*(hw-4)):(R()*2-1)*hw;if(ok(x,zz,m))return[x,zz];}return null;};
  // --- wildflower meadows (slime meadow + scattered)
  const PAL=[['#f06292','#ffffff','#f8bbd0'],['#ffd54f','#fff59d','#ffffff'],['#9575cd','#b39ddb','#e1f5fe'],['#ff8a65','#ffcc80','#fff3e0'],['#4fc3f7','#e1f5fe','#ffffff']];
  for(let p=0;p<(LQ?8:26);p++){const s=spot(40,p<18?115:300,2);if(!s)continue;const[cx,cz]=s,rad=2.2+R()*3,pal=PAL[(R()*PAL.length)|0],n=LQ?24:50+(R()*50|0);
    for(let i=0;i<n;i++){const a=R()*6.28,rr=Math.sqrt(R())*rad,x=cx+Math.sin(a)*rr,zz=cz+Math.cos(a)*rr;if(!ok(x,zz,-1.2))continue;const h=0.22+R()*0.38,col=C(pal[(R()*3)|0]);
      g.m=8;const w=0.02;g.triN([x-w,0,zz],[x+w,0,zz],[x,h,zz],UP,UP,UP,C('#3d6b2c'),C('#3d6b2c'),C('#5f8a3e'));
      g.m=0;push();T(x,h,zz);RY(R()*3);g.cyl(0,0.075,0.05,5,col,false,false);T(0,0.05,0);g.cyl(0.075,0,0.03,5,col,false,false);pop();}}
  // --- fallen logs & stumps
  const BK=()=>mixC('#4a3424','#5d4230',R()),RG=C('#b08a5a');
  for(let i=0;i<(LQ?6:18);i++){const s=spot(110,300,1.6);if(!s)continue;const[x,zz]=s,len=3.5+R()*3.5,r=0.32+R()*0.22,yaw=R()*6.28,bk=BK();
    g.m=3;push();T(x,r*0.85,zz);RY(yaw);RZ(Math.PI/2);T(0,-len/2,0);g.cyl(r*0.92,r,len,9,bk,false,true,0.08);pop();
    for(const e of[-1,1]){g.m=16;push();T(x+Math.cos(yaw)*e*len/2,r*0.85,zz-Math.sin(yaw)*e*len/2);RY(yaw);RZ(Math.PI/2);T(0,e>0?-0.01:0.01-0.02,0);g.cyl(r*0.9,r*0.9,0.02,9,RG,true,false);pop();}
    g.m=4;for(let k=0;k<3;k++){const t=(R()-0.5)*len*0.8;push();T(x+Math.cos(yaw)*t,r*1.6,zz-Math.sin(yaw)*t);SCL(0.5+R()*0.4,0.18,0.4+R()*0.3);g.sph(1,7,mixC('#3a6b2a','#567f34',R()),true);pop();}
    if(R()<0.6){g.m=23;for(let k=0;k<3;k++){const t=(R()-0.5)*len*0.7;push();T(x+Math.cos(yaw)*t,r*1.2,zz-Math.sin(yaw)*t);RY(yaw);T(0,0,r*0.95);RX(Math.PI/2);SCL(1,0.5,1);g.sph(0.13,7,C('#ffb74d'),true);pop();}}
    for(const t of[-0.35,0,0.35])Z.cols.push({x:x+Math.cos(yaw)*t*len,z:zz-Math.sin(yaw)*t*len,r:r+0.15});}
  for(let i=0;i<(LQ?8:22);i++){const s=spot(60,360,1);if(!s)continue;const[x,zz]=s,r=0.42+R()*0.32,h=0.35+R()*0.6,bk=BK();
    g.m=3;push();T(x,0,zz);g.cyl(r,r*1.18,h,10,bk,false,true,0.06);pop();g.m=16;push();T(x,h,zz);g.cyl(r*0.95,r*0.95,0.02,10,RG,true,false);pop();
    g.m=3;for(let k=0;k<4;k++){const a=k/4*6.28+R();push();T(x+Math.sin(a)*r,0.05,zz+Math.cos(a)*r);RY(a);RX(1.15);g.cyl(0.04,0.14,0.7,5,bk,true,true);pop();}Z.cols.push({x,z:zz,r:r+0.1});}
  // --- poison-mushroom grove: glowing clusters + giant landmark mushrooms (bioluminescent at night: mat 23)
  const CAPS=['#e53935','#8e24aa','#26c6da','#7c4dff','#ff7043'];
  for(let c=0;c<(LQ?20:64);c++){const s=spot(115,195,0.4);if(!s)continue;const[cx,cz]=s,n=3+(R()*5|0),cap=C(CAPS[(R()*CAPS.length)|0]);
    for(let i=0;i<n;i++){const x=cx+(R()-0.5)*0.9,zz=cz+(R()-0.5)*0.9,h=0.12+R()*0.3,cr=0.08+R()*0.12;g.m=0;push();T(x,0,zz);RZ((R()-0.5)*0.3);g.cyl(cr*0.35,cr*0.45,h,6,C('#efe6d4'),false,true);
      T(0,h,0);g.m=23;SCL(1,0.55,1);g.sph(cr,8,cap,true);pop();}}
  for(let i=0;i<(LQ?3:9);i++){const s=spot(118,192,2.5);if(!s)continue;const[x,zz]=s,h=2.2+R()*2.4,cr=1.1+R()*1.0,cap=C(CAPS[i%CAPS.length]);
    g.m=0;push();T(x,0,zz);hdCyl(g,0.22+cr*0.12,0.34+cr*0.16,h,10,C('#ece2cc'),3);pop();
    g.m=0;push();T(x,h*0.72,zz);g.cyl(cr*0.42,0.2+cr*0.1,0.12,10,C('#f3ead8'),true,true);pop();
    g.m=23;push();T(x,h-0.05,zz);SCL(1,0.6,1);g.sph(cr,14,cap,true);pop();
    g.m=0;for(let k=0;k<9;k++){const a=R()*6.28,t=0.25+R()*0.55;push();T(x+Math.sin(a)*cr*t*1.05,h-0.05+cr*0.6*Math.sqrt(1-t*t)+0.015,zz+Math.cos(a)*cr*t*1.05);SCL(1,0.4,1);g.sph(0.07+R()*0.06,6,C('#fff8e1'),true);pop();}
    Z.cols.push({x,z:zz,r:0.5});Z.lights.push({x,y:h*0.6,z:zz,c:cap[0]>cap[2]?[1.0,0.35,0.45]:[0.35,0.6,1.0],r:6.5,bi:0.85});}
  // --- mossy ruins in the shadow-wolf thicket
  for(const[rx,rz]of[[-17,212],[19,236],[-16,252],[17,200]]){if(!ok(rx,rz,0)&&!ok(rx+2,rz,0))continue;const ST2=()=>mixC('#7d7a72','#8f8a80',R());
    for(let k=0;k<5;k++){const a=k/5*6.28+R()*0.4,x=rx+Math.sin(a)*3.4,zz=rz+Math.cos(a)*3.4,h=1.2+R()*3.2;g.m=12;push();T(x,0,zz);g.cyl(0.62,0.72,0.35,10,ST2(),true,true);T(0,0.35,0);
        hdCyl(g,0.44,0.5,h,10,ST2(),Math.ceil(h/1.4));if(h>3.6){T(0,h,0);g.cyl(0.7,0.5,0.32,10,ST2(),true,true);}pop();Z.cols.push({x,z:zz,r:0.7});}
    g.m=12;push();T(rx+1.2,0.45,rz-1.6);RY(R()*3);RZ(Math.PI/2);T(0,-1,0);g.cyl(0.46,0.46,2.0,10,ST2(),true,true);pop();Z.cols.push({x:rx+1.2,z:rz-1.6,r:0.8});
    push();T(rx-0.6,0,rz+0.8);RY(R()*3);hdBox(g,3.2,1.1,0.6,ST2(),1);T(0.4,1.1,0);hdBox(g,1.8,0.5,0.55,ST2(),1);pop();Z.cols.push({x:rx-0.6,z:rz+0.8,r:1.5});
    for(let k=0;k<6;k++)rock(g,rx+(R()-0.5)*7,rz+(R()-0.5)*7,0.25+R()*0.4,mixC('#76736b','#8d8a82',R()));}
  // --- wolf-king den (cave mouth in a rock mound)
  {const cx=-27,cz=279,face=Math.PI/2;g.m=6;for(let k=0;k<16;k++){const a=-1.4+k/15*2.8,rr=4.2+R()*1.2,x=cx-Math.cos(a)*rr*0.7,zz=cz+Math.sin(a)*rr,s=1.4+R()*1.6;
      push();T(x,s*0.3,zz);RY(R()*6);SCL(s,s*(0.9+R()*0.6),s*0.95);g.sph(1,9,mixC('#4e5258','#666a70',R()),false,0.35);pop();Z.cols.push({x,z:zz,r:s*0.75});}
    for(let k=0;k<6;k++){push();T(cx-1.5+R(),4.2+R()*1.2,cz+(R()-0.5)*4);RY(R()*6);SCL(2.2,1.2,2.0);g.sph(1,9,mixC('#4a4e54','#5e6268',R()),false,0.35);pop();}
    g.m=0;push();T(cx+1.1,0,cz);RY(face);RX(-Math.PI/2);g.ring(0,2.6,0,Math.PI*2,24,C('#07070a'));pop();
    push();T(cx+0.6,0.012,cz);g.box(2.4,0.02,5.2,C('#1a1a1e'));pop();
    g.m=15;for(const dz of[-0.32,0.32]){push();T(cx+1.22,1.25,cz+dz-0.6);g.sph(0.07,6,C('#ff3b2f'),true);pop();}
    for(let k=0;k<7;k++){const bx=cx+2.2+R()*3.2,bz=cz+(R()-0.5)*6;if(R()<0.4)hdSkull(g,bx,0,bz,R()*6,1.1);for(let b=0;b<3;b++)hdBone(g,bx+(R()-0.5)*0.7,0.03,bz+(R()-0.5)*0.7,R()*6,0.45+R()*0.25);}
    g.m=0;for(let k=0;k<4;k++){push();T(cx+2.0,1.4+k*0.18,cz-3.0);RY(face);RZ(0.5);g.box(0.05,0.9,0.04,C('#2a2a2e'));pop();}}
  // --- rune stone circle around the ancient glade
  {const cz=326,rad=17,N=12;for(let k=0;k<N;k++){const a=k/N*6.283+0.13,x=Math.sin(a)*rad,zz=cz+Math.cos(a)*rad;if(Math.hypot(x+21,zz-332)<6||PLs.some(p=>Math.hypot(x-p[0],zz-p[1])<4))continue;
      const h=2.6+R()*1.6;g.m=6;push();T(x,0,zz);RY(a+Math.PI/4);g.cyl(0.42,0.62,h,4,mixC('#7a7d82','#8c8f94',R()),true,false,0.12);pop();
      g.m=15;push();T(x-Math.sin(a)*0.36,h*0.45,zz-Math.cos(a)*0.36);RY(a);g.box(0.22,0.9,0.04,C('#4de1d1'));T(0,0.35,0);RZ(0.8);g.box(0.08,0.45,0.04,C('#4de1d1'));pop();
      Z.cols.push({x,z:zz,r:0.65});Z.lights.push({x:x-Math.sin(a)*1.0,y:1.3,z:zz-Math.cos(a)*1.0,c:[0.3,0.95,0.9],r:4.5,bi:0.9});}}
  // --- pebbles along the path edges
  for(let zz=40;zz<366;zz+=LQ?4:1.3){for(const s of[-1,1]){if(R()<0.45)continue;const x=px(zz)+s*(2.5+R()*0.9);if(Z.ponds.some(p=>Math.hypot(x-p.x,zz-p.z)<p.r+0.5))continue;
      g.m=6;push();T(x,0.04,zz);RY(R()*6);SCL(0.12+R()*0.16,0.07+R()*0.07,0.1+R()*0.14);g.sph(1,6,mixC('#7f7a70','#9b958a',R()),false,0.3);pop();}}
  g.m=pm;}
// day butterflies (fireflies at night are in hd_town.js)
{const _hb=hdAmb;hdAmb=function(){_hb();if(!Z||Z.theme!=='forest'||SHMODE||!window.KHD)return;const d=(window.__FU&&window.__FU.EC&&window.__FU.EC.day)||0;
  if(d>0.5&&frame%11===0&&CAM.tz>36){const x=CAM.tx+rand(-10,10),z=CAM.tz+rand(0,18);parts.push({x,y:rand(0.5,1.8),z,vx:rand(-0.02,0.02),vy:rand(-0.002,0.01),vz:rand(-0.02,0.02),l:160,ml:160,c:C(pick(['#ffffff','#fff176','#f48fb1','#81d4fa','#ffb74d'])),s:0.09,g:-0.0001});}};}

