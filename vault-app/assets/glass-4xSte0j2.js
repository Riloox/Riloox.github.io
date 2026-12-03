import{W as b,S as L,C as _,T as A,a as x,L as C,N as z,V as n,b as F,c as k,d as M,M as G,P as N,B as W,e as w,O as v,Z as E,f as V,g as U}from"./three.module-m0kFOG34.js";import{D as y,S as B,L as q,P as R}from"./main-kpsCaaGV.js";import"./profile-D1VpIzBr.js";const H=`
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`,O=`
  precision highp float;
  uniform vec2 uRes;
  uniform float uDpr;
  uniform vec3 uStage;
  uniform vec4 uResRect;
  uniform sampler2D uResTex;
  uniform float uResReady;
  uniform mat3 uHinv;
  uniform vec2 uDesign;
  uniform vec2 uPlate;
  uniform vec2 uLantern;
  uniform float uTime;
  uniform float uPower;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  float matte(vec2 css) {
    vec2 uv = (css - uResRect.xy) / uResRect.zw;
    if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0;
    return texture2D(uResTex, vec2(uv.x, 1.0 - uv.y)).a * uResReady;
  }

  // a lantern flame: two slow wobbles and a fast shiver
  float flame(float t) {
    return 0.82 + 0.1 * sin(t * 1.7) * sin(t * 2.9 + 1.3) + 0.08 * sin(t * 13.0) * sin(t * 7.3);
  }

  void main() {
    vec2 css = vec2(gl_FragCoord.x / uDpr, uRes.y - gl_FragCoord.y / uDpr);
    vec2 p = (css - uStage.yz) / uStage.x;

    vec3 q = uHinv * vec3(p, 1.0);
    vec2 suv = (q.xy / q.z) / uDesign;
    float inside = smoothstep(-0.002, 0.003, suv.x) * smoothstep(-0.002, 0.003, 1.0 - suv.x)
                 * smoothstep(-0.003, 0.004, suv.y) * smoothstep(-0.003, 0.004, 1.0 - suv.y);

    float m = matte(css);
    float fl = flame(uTime);
    float hum = 0.97 + 0.03 * sin(uTime * 60.0) * sin(uTime * 3.1);

    vec3 add = vec3(0.0);
    float dark = 0.0;

    /* ---- the glass ---- */
    float g = inside * (1.0 - m);
    float e = min(min(suv.x, 1.0 - suv.x) * (uDesign.x / uDesign.y), min(suv.y, 1.0 - suv.y));
    float tube = 1.0 - smoothstep(0.0, 0.16, e);
    dark += g * tube * tube * 0.6;
    float roll = exp(-pow((suv.y - fract(uTime * 0.075)) * 14.0, 2.0));
    add += g * uPower * roll * vec3(0.03, 0.09, 0.05);
    float sheen = smoothstep(0.28, 0.0, abs(suv.x * 0.55 + suv.y - 0.32)) * (1.0 - suv.y);
    add += g * sheen * 0.022 * vec3(0.75, 1.0, 0.85);
    float lr = exp(-pow(length((p - vec2(1277.0, 296.0)) / vec2(55.0, 150.0)), 2.0));
    add += g * lr * fl * vec3(0.22, 0.12, 0.035);
    add += g * uPower * vec3(0.0, 0.010, 0.005) * (hash(vec2(floor(uTime * 24.0), 3.0)) - 0.3);

    /* ---- phosphor light spilling onto the bezel, desk and wall ---- */
    vec2 over = max(abs(suv - 0.5) - 0.5, 0.0) * vec2(1030.0, 480.0);
    float dpx = length(over);
    float spill = exp(-dpx / 70.0) * 0.12 + exp(-dpx / 300.0) * 0.06;
    // the room takes it fully; his back only catches a little, with no seam at the glass edge
    float receive = (1.0 - inside) * (1.0 - m) + m * 0.3;
    add += receive * spill * uPower * hum * vec3(0.10, 0.80, 0.38);

    /* ---- the resident: green rim where he faces the glass ---- */
    vec2 toward = normalize(vec2(0.78, -0.62));
    float mo = matte(css + toward * max(3.0, 4.5 * uStage.x));
    float rim = clamp(m - mo, 0.0, 1.0);
    add += rim * uPower * hum * vec3(0.16, 0.95, 0.48) * 0.26;
    add += m * uPower * vec3(0.0, 0.03, 0.015);

    /* ---- lantern ---- */
    float ld = length(p - uLantern);
    add += vec3(1.0, 0.56, 0.2) * (exp(-ld / 34.0) * 0.16 + exp(-ld / 230.0) * 0.07) * (fl - 0.55);
    dark += (1.0 - fl) * 0.22 * exp(-ld / 520.0);

    /* ---- lens: vignette and grain ---- */
    vec2 vuv = css / uRes - 0.5;
    dark += smoothstep(0.42, 0.95, length(vuv * vec2(1.0, 1.25))) * 0.6;
    float n = hash(floor(css * 0.9) + fract(uTime * 7.31) * 113.0) - 0.5;
    add += max(n, 0.0) * 0.045;
    dark += max(-n, 0.0) * 0.06;

    dark = clamp(dark, 0.0, 0.92);
    gl_FragColor = vec4(add, dark);
  }
`,Q=`
  attribute vec4 aSeed;
  uniform vec2 uRes;
  uniform vec3 uStage;
  uniform vec2 uPlate;
  uniform vec2 uLantern;
  uniform float uTime;
  uniform float uDpr;
  varying float vLight;
  varying float vWarm;

  void main() {
    float speed = 3.0 + 9.0 * aSeed.z;
    vec2 p = vec2(mix(160.0, uPlate.x, aSeed.x), mod(aSeed.y * uPlate.y + uTime * speed, uPlate.y));
    p.x += sin(uTime * (0.15 + 0.2 * aSeed.w) + aSeed.w * 6.283) * 18.0;
    vec2 css = p * uStage.x + uStage.yz;
    gl_Position = vec4(css.x / uRes.x * 2.0 - 1.0, 1.0 - css.y / uRes.y * 2.0, 0.0, 1.0);

    float lamp = exp(-length(p - uLantern) / 260.0);
    float screen = smoothstep(700.0, 120.0, p.y) * 0.3;
    vLight = lamp * 0.9 + screen;
    vWarm = lamp / (lamp + screen + 0.001);
    float depth = 0.6 + 2.6 * aSeed.z * aSeed.z;
    gl_PointSize = depth * uStage.x * uDpr;
  }
`,I=`
  precision mediump float;
  varying float vLight;
  varying float vWarm;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vLight * 0.55;
    vec3 c = mix(vec3(0.55, 1.0, 0.7), vec3(1.0, 0.78, 0.5), vWarm);
    gl_FragColor = vec4(c * a, 0.0);
  }
`,S=170;function K(P,T){const t=new b({canvas:P,alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"}),s=Math.min(window.devicePixelRatio||1,1.5);t.setPixelRatio(s),t.setClearColor(0,0);const l=new L,D=new _,m=new n(1,1),f=new M(1,0,0),p={value:0},u={uRes:{value:m},uDpr:{value:s},uStage:{value:f},uPlate:{value:new n(R.w,R.h)},uLantern:{value:new n(...q)},uTime:p},o=new A().load(T,()=>{a.uniforms.uResReady.value=1});o.minFilter=C,o.generateMipmaps=!1;const a=new x({vertexShader:H,fragmentShader:O,uniforms:{...u,uResRect:{value:new k},uResTex:{value:o},uResReady:{value:0},uHinv:{value:new F().set(...B)},uDesign:{value:new n(y.w,y.h)},uPower:{value:0}},blending:z,depthTest:!1,depthWrite:!1}),i=new G(new N(2,2),a);i.frustumCulled=!1,l.add(i);const d=new Float32Array(S*4);for(let e=0;e<d.length;e++)d[e]=Math.random();const r=new W;r.setAttribute("aSeed",new w(d,4)),r.setAttribute("position",new w(new Float32Array(S*3),3));const g=new x({vertexShader:Q,fragmentShader:I,uniforms:u,transparent:!0,blending:V,blendSrc:v,blendDst:v,blendSrcAlpha:E,blendDstAlpha:v,depthTest:!1,depthWrite:!1}),c=new U(r,g);return c.frustumCulled=!1,c.renderOrder=1,l.add(c),{render(e){f.set(e.stage.scale,e.stage.x,e.stage.y),a.uniforms.uResRect.value.set(e.resident.x,e.resident.y,e.resident.w,e.resident.h),a.uniforms.uPower.value=e.power,p.value=e.time,t.render(l,D)},resize(e,h){m.set(e,h),t.setSize(e,h,!1)},setQuality(e){u.uDpr.value=s*e,t.setPixelRatio(s*e)},dispose(){i.geometry.dispose(),a.dispose(),r.dispose(),g.dispose(),o.dispose(),t.dispose()}}}export{K as createGlass};
