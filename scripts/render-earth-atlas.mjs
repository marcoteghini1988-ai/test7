import {writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
function bakeEarthAtlas(){
  const cell=136, grid=8, width=cell*grid;
  const pixels=new Uint8Array(width*width);
  const bases=[[110,91,76],[91,99,110],[175,106,65],[227,156,62],[112,92,72],[133,119,99],[194,205,216]];
  const palette=[[0,0,0]],alpha=[0];
  for(const color of bases)for(let k=0;k<32;k++){
    const scale=.19+k*.045;
    palette.push(color.map((c,i)=>Math.min(255,Math.round(c*scale+Math.max(0,k-23)*(i===2?3.5:2.4)))));alpha.push(255);
  }
  for(let k=0;k<28;k++){palette.push([115+k*3,84+k*3,58+k*2]);alpha.push(Math.round(k*235/27));}
  const hash=n=>{const x=Math.sin(n*76.13+17.2)*34502.612;return x-Math.floor(x);};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const unit=a=>a.map(v=>v/Math.sqrt(dot(a,a)));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const eye=unit([.38,-1,.39]),right=unit(cross([0,0,1],eye)),up=cross(eye,right),light=unit([-.57,-.52,.78]);
  function rings(levels,n,rough,seed,flat=[1,1]){
    const points=[],faces=[];
    for(const [j,[z,r]] of levels.entries())for(let i=0;i<n;i++){
      const angle=Math.PI*2*(i+.22*rough*j)/n;
      const radius=r*(1+rough*(hash(seed+i)*1.6-.8)+rough*.53*(hash(seed+j*53+i)-.5));
      points.push([Math.cos(angle)*radius*flat[0],Math.sin(angle)*radius*flat[1],z+(hash(seed+j*39+i)-.5)*rough*.42]);
    }
    for(let j=0;j<levels.length-1;j++)for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n;faces.push([a,b,b+n],[a,b+n,a+n]);
    }
    for(const offset of [0,(levels.length-1)*n])for(let i=1;i<n-1;i++)faces.push([offset,offset+i,offset+i+1]);
    return {points,faces};
  }
  const flint=rings([[-.96,.14],[-.58,.46],[-.19,.67],[.29,.53],[.68,.37],[.97,.04]],7,.40,7,[1,.57]);
  const ram=rings([[-1,.48],[-.93,.55],[-.70,.55],[-.63,.40],[-.54,.40],[-.49,.47],[-.40,.47],[-.35,.37],[.38,.36],[.43,.45],[.55,.45],[.61,.34],[.82,.33],[1,.23]],10,.02,11);
  const shell=rings([[-.39,.65],[-.15,.97],[.12,.96],[.33,.75],[.56,.43],[.64,.10]],9,.23,13,[1,.6]);
  const sirio={points:[],faces:[]};
  for(const [i,[x,y,height,r]] of [[0,0,1,.32],[-.36,.06,.72,.26],[.36,0,.70,.23],[.12,.28,.66,.23],[-.18,-.28,.6,.22]].entries()){
    const raw=rings([[-.75,r*.90],[-.54,r],[.47,r],[.89,.025]],6,.035,31+i);
    const offset=sirio.points.length;
    sirio.faces.push(...raw.faces.map(f=>f.map(k=>k+offset)));
    sirio.points.push(...raw.points.map(p=>[p[0]+x+p[2]*x*.5,p[1]+y+p[2]*y*.5,p[2]*height+(i?-.19:0)]));
  }
  const basalt=rings([[-.84,.39],[-.60,.79],[-.18,.98],[.28,.91],[.63,.69],[.85,.30]],9,.28,82,[1,.88]);
  const slate=rings([[-.47,.76],[-.38,.94],[-.24,.90],[-.18,1],[-.11,.96],[.08,.99],[.15,.89],[.28,.86],[.43,.72]],9,.19,63,[1.15,.46]);
  const quartz=rings([[-1,.025],[-.64,.33],[.47,.36],[.66,.28],[1.01,.012]],6,.035,16);
  function intensity(row,x,y,z,n,edge,lit,spec){
    const broad=(Math.sin(x*5.2+y*7.9+z*2.7)+.43*Math.sin(y*12-z*8+x*4)+.22*Math.sin(x*21+z*13))/1.65;
    const grain=(Math.sin(x*115+y*84+z*79)*Math.cos(z*113-y*45)+.55*Math.sin(x*57-z*61+y*38))/1.55;
    let vein=.09,shine=.30;
    switch(row){
      case 0:vein=.04+.21*Math.max(0,Math.cos(32*Math.hypot(x+.48,z-.62)+broad*2))**8+(broad>.48?.28:0);break;
      case 1:vein=.02+(Math.abs(z+.47)<.09?.22:0)+(Math.abs(z-.49)<.07?.26:0)+(z<-.78?.19:0)+((Math.abs(Math.cos((x-y)*23))>.94&&Math.abs(z)<.37)?.17:0);shine=1;break;
      case 2:case 5:{const w=(z*1.35+x*.15+y*.29)*(row===2?31:52)+broad*2.3;vein=.07+.17*Math.sin(w)+(Math.cos(w)>.68?.32:0);break;}
      case 3:case 6:vein=.04+.26*Math.abs(n[0])+.14*Math.sin(z*12+x*9)+(Math.abs(x+y*.4+Math.sin(z*9)*.09)<.028?.25:0);shine=1.1;break;
      case 4:vein=.03+(broad>.30?.21:0)+.46*Math.exp(-Math.abs(Math.sin(x*5.7+y*6.4+z*3.1+broad*2))*18)+.08*Math.cos((z+x*.2)*24);break;
    }
    return (.43+.75*lit)*(1+vein*.69)+broad*.125+grain*(row===3||row===6?.026:.09)+spec*shine*.52+Math.exp(-edge*56)*lit*.10;
  }
  const meshes=[flint,ram,shell,sirio,basalt,slate,quartz];
  for(let row=0;row<7;row++)for(let frame=0;frame<grid;frame++){
    const mesh=meshes[row],theta=frame*Math.PI/4+.26,co=Math.cos(theta),si=Math.sin(theta);
    const world=mesh.points.map(([x,y,z])=>[x*co-y*si,x*si+y*co,z]);
    const projected=world.map(p=>[cell*(.5+.405*dot(p,right)),cell*(.5-.405*dot(p,up)),dot(p,eye)]);
    const depth=new Float32Array(cell*cell).fill(-1000);
    for(const ids of mesh.faces){
      const [a,b,c]=ids.map(i=>projected[i]),[p,q,r]=ids.map(i=>mesh.points[i]);
      const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<.002)continue;
      let normal=unit(cross(sub(world[ids[1]],world[ids[0]]),sub(world[ids[2]],world[ids[0]])));
      if(dot(normal,eye)<0)normal=normal.map(v=>-v);
      const lit=Math.max(0,dot(normal,light)),reflection=normal.map((n,i)=>2*dot(normal,light)*n-light[i]);
      const spec=Math.max(0,dot(reflection,eye))**10;
      const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(cell-1,Math.ceil(Math.max(a[0],b[0],c[0])));
      const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(cell-1,Math.ceil(Math.max(a[1],b[1],c[1])));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den;
        const v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den;
        const w=1-u-v,z=u*a[2]+v*b[2]+w*c[2],index=y*cell+x;
        if(u<0||v<0||w<0||z<=depth[index])continue;depth[index]=z;
        const lum=intensity(row,u*p[0]+v*q[0]+w*r[0],u*p[1]+v*q[1]+w*r[1],u*p[2]+v*q[2]+w*r[2],normal,Math.min(u,v,w),lit,spec);
        pixels[(row*cell+y)*width+frame*cell+x]=1+32*row+Math.max(0,Math.min(31,Math.round((lum-.19)/.045)));
      }
    }
  }
  function field(x,y,seed){
    const ix=Math.floor(x),iy=Math.floor(y),t=x-ix,s=y-iy;
    const u=t*t*(3-2*t),v=s*s*(3-2*s);
    const lattice=(a,b)=>hash(seed+47*a+173*b);
    return (1-v)*((1-u)*lattice(ix,iy)+u*lattice(ix+1,iy))+v*((1-u)*lattice(ix,iy+1)+u*lattice(ix+1,iy+1))-.5;
  }
  for(let frame=0;frame<8;frame++)for(let y=0;y<cell;y++)for(let x=0;x<cell;x++){
    const a=2*x/cell-1,b=2*y/cell-1;
    let n=0;for(let f=0;f<5;f++)n+=.65*2**(-f)*field(a*2**(f+1),b*2**(f+1),frame*631+f*113);
    const density=Math.max(0,Math.min(1,(1-Math.hypot(a,b)+n*.84)*1.4));
    if(density>.014)pixels[(7*cell+y)*width+frame*cell+x]=225+Math.round(density**1.43*27);
  }
  return {pixels,palette,alpha,width};
}
const {pixels,width,palette,alpha}=bakeEarthAtlas();
const scan=Buffer.alloc(width*(width+1));
for(let y=0;y<width;y++)scan.set(pixels.subarray(y*width,(y+1)*width),y*(width+1)+1);
const be=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b;};
function chunk(tag,data){
  const payload=Buffer.concat([Buffer.from(tag),Buffer.from(data)]);
  let crc=-1;
  for(const a of payload){crc^=a;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  return Buffer.concat([be(data.length),payload,be(crc^-1)]);
}
const head=Buffer.concat([be(width),be(width),Buffer.from([8,3,0,0,0])]);
writeFileSync(new URL('../src/earthMineralsAtlas.png',import.meta.url),Buffer.concat([
 Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('PLTE',palette.flat()),
 chunk('tRNS',alpha),chunk('IDAT',deflateSync(scan,{level:9})),chunk('IEND',[])
]));
