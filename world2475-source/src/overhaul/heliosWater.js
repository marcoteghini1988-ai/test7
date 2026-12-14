import * as T from 'three';
import { createAmbientMotion, staticDepthCapture, backdropShader } from './heliosAmbient.js';

// Each row follows the two banks in the original 941 × 1672 valley artwork.
// Separate reaches leave the bridge deck, boulders and dry banks untouched.
const reaches = [{
  speed: 17,
  rows: [[937, 941, 1129], [932, 941, 1140], [913, 939, 1148], [901, 926, 1155], [891, 908, 1161]]
}, {
  speed: 26,
  rows: [[877, 900, 1157], [863, 893, 1166], [851, 877, 1180], [839, 865, 1192], [830, 861, 1197]]
}, {
  speed: 19,
  rows: [[834, 862, 1198], [801, 859, 1206], [778, 824, 1213], [763, 801, 1219]]
}, {
  speed: 29,
  rows: [[757, 781, 1221], [745, 773, 1228], [738, 758, 1239], [729, 748, 1249], [722, 730, 1254]]
}, {
  speed: 34,
  rows: [[805, 835, 1223], [798, 826, 1234], [788, 816, 1251], [780, 805, 1269], [776, 796, 1285], [776, 790, 1293]]
}, {
  speed: 17,
  rows: [[634, 649, 1357], [620, 662, 1364], [599, 664, 1372], [583, 644, 1380], [578, 623, 1387]]
}, {
  speed: 22,
  rows: [[629, 652, 1387], [618, 654, 1398], [601, 648, 1411], [589, 619, 1421], [584, 613, 1430]]
}, {
  speed: 34,
  rows: [[646, 667, 1404], [639, 663, 1415], [631, 659, 1427], [626, 655, 1440], [625, 658, 1450]]
}, {
  speed: 24,
  rows: [[596, 618, 1431], [601, 636, 1440], [614, 659, 1452], [632, 679, 1465], [651, 707, 1476], [669, 731, 1485], [710, 759, 1496]]
}, {
  speed: 42,
  rows: [[708, 755, 1498], [723, 770, 1507], [738, 785, 1522], [746, 792, 1540], [751, 801, 1558], [752, 805, 1574], [748, 817, 1587]]
}, {
  speed: 28,
  rows: [[630, 656, 1508], [628, 674, 1519], [638, 684, 1532], [649, 698, 1541], [672, 719, 1553], [690, 744, 1566], [714, 757, 1577]]
}, {
  speed: 24,
  rows: [[752, 812, 1585], [755, 841, 1592], [780, 871, 1600], [805, 907, 1610], [834, 940, 1621], [861, 941, 1634], [895, 941, 1650], [933, 941, 1664]]
}, {
  speed: 13,
  rows: [[690, 697, 217], [688, 695, 225], [682, 689, 237], [679, 688, 251], [672, 686, 273], [670, 686, 283]]
}, {
  speed: 13,
  rows: [[811, 819, 280], [804, 813, 293], [799, 807, 310], [790, 802, 325], [786, 799, 333]]
}, {
  speed: 10,
  rows: [[285, 289, 239], [282, 287, 247], [278, 285, 257], [275, 283, 267]]
}, {
  speed: 4,
  lake: true,
  rows: [[650, 743, 325], [646, 775, 331], [648, 782, 340], [648, 770, 347], [647, 736, 354], [651, 705, 363]]
}];
const passThrough = `
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
function channelSurface(valley, rows, clock, onTerrain) {
  const positions = [],
    coords = [],
    currents = [],
    banks = [],
    indices = [];
  function screenY(v) {
    let i = 1;
    while (i < rows.length - 1 && v > rows[i][1]) i++;
    const [y0, s0] = rows[i - 1],
      [y1, s1] = rows[i];
    return y0 + (v - s0) * (y1 - y0) / (s1 - s0);
  }
  for (const reach of reaches) {
    const start = positions.length / 3;
    const path = [];
    let distance = 0;
    for (let i = 1; i < reach.rows.length; i++) {
      const a = reach.rows[i - 1],
        b = reach.rows[i],
        dx = (b[0] + b[1] - a[0] - a[1]) * .5,
        dy = b[2] - a[2];
      const length = Math.hypot(dx, dy),
        steps = Math.max(1, Math.ceil(length / 4));
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        path.push([T.MathUtils.lerp(a[0], b[0], t), T.MathUtils.lerp(a[1], b[1], t), a[2] + dy * t, distance + length * t, dx / length, dy / length]);
      }
      distance += length;
      if (i === reach.rows.length - 1) path.push([...b, distance, dx / length, dy / length]);
    }
    const lanes = 8;
    path.forEach(([l, r, y, along, dx, dy], i) => {
      for (let j = 0; j <= lanes; j++) {
        const side = j / lanes,
          u = T.MathUtils.lerp(l, r, side) / 941,
          v = y / 1672;
        const p = onTerrain(u, screenY(v));
        positions.push(p.x, p.y, p.z);
        coords.push(u, 1 - v);
        currents.push(reach.lake ? .993 : dx, reach.lake ? .12 : dy, reach.speed, along);
        banks.push(side, Math.min(1, along / 6, (distance - along) / 6), reach.lake ? 1 : 0);
        if (i && j) {
          const n = start + i * (lanes + 1) + j;
          indices.push(n - lanes - 2, n - 1, n, n - lanes - 2, n, n - lanes - 1);
        }
      }
    });
  }
  const geometry = new T.BufferGeometry();
  for (const [name, data, size] of [['position', positions, 3], ['uv', coords, 2], ['current', currents, 4], ['bank', banks, 3]]) geometry.setAttribute(name, new T.Float32BufferAttribute(data, size));
  geometry.setIndex(indices);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: {
      uTime: clock,
      terrain: {
        value: valley
      }
    },
    vertexShader: `uniform float uTime;attribute vec4 current;attribute vec3 bank;varying vec4 flow;varying vec3 edge;varying vec2 st;
    void main(){
      flow=current;edge=bank;st=uv;
      float envelope=smoothstep(0.,.24,min(bank.x,1.-bank.x))*bank.y;
      float travel=mix(current.w,uv.x*941.,bank.z)-uTime*current.z;
      vec3 surface=position;
      surface.y+=envelope*(.021*sin(travel*.52+bank.x*5.)+.010*sin(travel*.85-bank.x*8.));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(surface,1.);
    }`,
    fragmentShader: `uniform float uTime;uniform sampler2D terrain;varying vec4 flow;varying vec3 edge;varying vec2 st;
    void main(){
      vec2 pixel=vec2(1./941.,1./1672.),p=vec2(st.x,1.-st.y)/pixel;
      vec2 dir=normalize(flow.xy),side=vec2(-dir.y,dir.x),texDir=dir*vec2(1.,-1.);
      float crossway=dot(p,side);
      float along=mix(flow.w,p.x,edge.z)-uTime*flow.z;
      float w=sin(along*.52+sin(crossway*.38)*1.7);
      float w2=sin(along*.83-crossway*.28+sin(along*.11));
      float rim=smoothstep(0.,.19,min(edge.x,1.-edge.x))*smoothstep(0.,.65,edge.y);
      float phase=fract(uTime*.86+crossway*.009),other=fract(phase+.5);
      vec2 drift=texDir*pixel*flow.z*.73;
      vec2 refractUv=st+pixel*vec2(w*.97,w2*.74)*rim;
      vec3 a=texture2D(terrain,refractUv-drift*(phase-.5)*rim).rgb;
      vec3 b=texture2D(terrain,refractUv-drift*(other-.5)*rim).rgb;
      vec3 river=mix(a,b,abs(phase*2.-1.));
      float surge=.84+.16*sin(along*.09+sin(crossway*.21));
      float crest=surge*smoothstep(.66,1.55,w*.77+w2*.84);
      float foam=clamp(dot(river,vec3(.23,.6,.17))*1.55,.14,1.);
      // Moving facet normals reflect the sky; fast reaches shear the crests into foam.
      vec3 normal=normalize(vec3(.26*cos(along*.52+crossway*.26),1.,.19*cos(along*.83-crossway*.28)));
      float reflection=pow(max(0.,dot(normal,normalize(vec3(-.19,.97,.14)))),19.);
      float streak=pow(max(0.,sin(along*.25+1.7*sin(crossway*.62))),7.)*
          smoothstep(.08,.9,sin(crossway*.73+along*.021));
      river*=.94+.12*w;
      river+=vec3(.028,.045,.063)*reflection+vec3(.22,.28,.30)*streak*foam*smoothstep(15.,32.,flow.z);
      river+=vec3(.15,.21,.23)*crest*mix(foam,.38,edge.z);
      gl_FragColor=vec4(river,rim*.95);
      #include <colorspace_fragment>
    }`
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;
  return mesh;
}
const jetPath = `
 vec3 stream(float t,float angle,float time){
   float height=1.32+.105*sin(time*2.7+angle*3.);
   float r=mix(.28,1.21,t);
   float wiggle=.021*sin(t*24.-time*8.+angle)*sin(3.14159*t);
   return vec3(cos(angle)*r-sin(angle)*wiggle,mix(.74,.50,t)+4.*height*t*(1.-t),sin(angle)*r+cos(angle)*wiggle);
 }`;
function fountainWater(source, clock) {
  const root = new T.Group();
  root.position.copy(source.position);
  root.scale.copy(source.scale);
  root.quaternion.copy(source.quaternion);
  const basin = new T.Mesh(new T.CircleGeometry(1.32, 64), new T.ShaderMaterial({
    uniforms: {
      uTime: clock
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;uniform float uTime;
    void main(){float r=length(p);float rings=0.;
    for(int i=0;i<8;i++){float a=float(i)*.785398;float d=distance(p,1.21*vec2(cos(a),-sin(a)));
       float ripple=.5+.5*cos(38.*d-uTime*8.+a);rings+=pow(ripple,6.)*exp(-3.5*d);}
    float wave=sin(p.x*16.+p.y*9.-uTime*3.)*.5+.5;
    vec3 c=mix(vec3(.028,.19,.25),vec3(.18,.51,.56),wave*.50)+vec3(.40,.53,.54)*min(1.,rings);
    gl_FragColor=vec4(c,.86*smoothstep(.59,.70,r));}`
  }));
  basin.rotation.x = -Math.PI / 2;
  basin.position.y = .50;
  basin.renderOrder = 2;
  root.add(basin);
  const lip = new T.Mesh(new T.TorusGeometry(1.32, .038, 8, 64), new T.MeshBasicMaterial({
    color: 0xbfa373
  }));
  lip.position.y = .49;
  lip.rotation.x = -Math.PI / 2;
  root.add(lip);
  const vertices = [],
    idx = [];
  const cuts = 28,
    sides = 8;
  for (let k = 0; k < 8; k++) {
    const base = vertices.length / 3;
    for (let i = 0; i <= cuts; i++) for (let j = 0; j <= sides; j++) {
      vertices.push(i / cuts, j / sides * Math.PI * 2, k * Math.PI / 4);
      if (i && j) {
        const n = base + i * (sides + 1) + j;
        idx.push(n - sides - 2, n - 1, n, n - sides - 2, n, n - sides - 1);
      }
    }
  }
  const tubes = new T.BufferGeometry();
  tubes.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  tubes.setIndex(idx);
  const jets = new T.Mesh(tubes, new T.ShaderMaterial({
    uniforms: {
      uTime: clock
    },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float uTime;varying float section;varying float t;varying float angle;${jetPath}
    void main(){t=position.x;section=position.y;angle=position.z;vec3 p=stream(t,angle,uTime);
     vec3 tangent=normalize(stream(t+.002,angle,uTime)-p);vec3 lateral=vec3(-sin(angle),0.,cos(angle));
     float radius=mix(.048,.031,t)*(1.+.15*sin(37.*t-uTime*10.+angle));p+=radius*(lateral*cos(section)+cross(tangent,lateral)*sin(section));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float uTime;varying float section;varying float t;varying float angle;
    void main(){float edge=.5+.5*cos(section+angle*.6);float pulse=.5+.5*sin(35.*t-uTime*10.+angle);
    vec3 color=mix(vec3(.13,.54,.67),vec3(.89,.99,1.),pow(edge,2.)*.8+.2*pulse);
    gl_FragColor=vec4(color,.59+.31*edge);}`
  }));
  jets.frustumCulled = false;
  jets.renderOrder = 3;
  root.add(jets);
  // Small ballistic droplets peel away as the falling jet breaks up near impact.
  const seeds = [];
  for (let k = 0; k < 8; k++) for (let j = 0; j < 9; j++) seeds.push(k * Math.PI / 4, (j + .37 * k) / 9, j);
  const drops = new T.BufferGeometry();
  drops.setAttribute('position', new T.Float32BufferAttribute(seeds, 3));
  const spray = new T.Points(drops, new T.ShaderMaterial({
    uniforms: {
      uTime: clock,
      pixelRatio: {
        value: Math.min(devicePixelRatio, 3)
      }
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float uTime;uniform float pixelRatio;varying float fade;${jetPath}
   void main(){float a=position.x,q=fract(position.y+uTime*1.33);
    float t=mix(.57,1.,q);vec3 p=stream(t,a,uTime);p.xz+=vec2(sin(position.z*8.+a),cos(position.z*13.-a))*.15*q;
    p.y+=.15*sin(3.14159*q);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=(1.+.55*sin(position.z+1.))*pixelRatio;fade=sin(3.14159*q);}`,
    fragmentShader: `varying float fade;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.79,.96,1.,fade*(1.-smoothstep(.24,.5,d))*.81);}`
  }));
  spray.frustumCulled = false;
  spray.renderOrder = 4;
  root.add(spray);
  return root;
}
export function createHeliosWater(renderer, camera, valley, projectionRows, fountain, onTerrain, baseScene, roots) {
  const scene = new T.Scene(),
    clock = {
      value: 0
    };
  const updateAmbient = createAmbientMotion(baseScene, roots, scene, clock);
  const captureDepth = staticDepthCapture(renderer,baseScene,camera);
  const patches=[[.16,.292,.052,.025],[.125,.718,.08,.028],[.86,.692,.06,.025]].map(([u,v,w,h])=>[onTerrain(u,v),onTerrain(u+w,v+h)]);
  const bounds=patches.map(()=>new T.Vector4());
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const material = new T.ShaderMaterial({
    depthTest:true, depthWrite:true, depthFunc:T.AlwaysDepth,
    uniforms:{frame:{value:null},opaqueDepth:{value:null},breeze:clock,meadow:{value:bounds}},
    vertexShader:passThrough,fragmentShader:backdropShader
  });
  const backdrop = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);
  scene.add(channelSurface(valley, projectionRows, clock, onTerrain), fountainWater(fountain, clock));
  let frame,
    last = -Infinity;
  return {
    // Cache the exact resolved colour buffer, preserving the city's original lighting and resolution.
    capture() {
      const {
        width,
        height
      } = renderer.domElement;
      if (!frame || frame.image.width !== width || frame.image.height !== height) {
        frame?.dispose();
        frame = new T.FramebufferTexture(width, height);
        material.uniforms.frame.value = frame;
      }
      patches.forEach(([center,corner],i)=>{
        const a=center.clone().project(camera),b=corner.clone().project(camera);
        bounds[i].set((a.x+1)/2,(a.y+1)/2,Math.abs(a.x-b.x)/2,Math.abs(a.y-b.y)/2);
      });
      renderer.copyFramebufferToTexture(frame);
      material.uniforms.opaqueDepth.value = captureDepth(width,height);
    },
    render(t, force = false) {
      if (!frame || document.hidden || !force && t - last < 1 / 30 - .001) return;
      clock.value = calm.matches ? 0 : t;
      updateAmbient(clock.value);
      const autoShadow = renderer.shadowMap.autoUpdate;
      renderer.shadowMap.autoUpdate = false;
      try {renderer.render(scene,camera);} finally {renderer.shadowMap.autoUpdate=autoShadow;}
      last = t;
    }
  };
}
