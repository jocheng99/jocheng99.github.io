const N=`
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform vec2 uFit;
uniform vec3 uAngles;
varying vec3 vNormal;
varying vec3 vPosition;

vec3 orient(vec3 p) {
  vec3 s = sin(uAngles);
  vec3 c = cos(uAngles);
  p.yz = mat2(c.x, s.x, -s.x, c.x) * p.yz;
  p.xz = mat2(c.y, s.y, -s.y, c.y) * p.xz;
  p.xy = mat2(c.z, s.z, -s.z, c.z) * p.xy;
  return p;
}

void main() {
  vPosition = orient(aPosition);
  vNormal = orient(aNormal);
  float distance = 1.0 - vPosition.z * 0.15;
  gl_Position = vec4(vPosition.xy * uFit * 0.63, -vPosition.z * 0.24, distance);
}
`,I=`
precision mediump float;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vec3 normal = normalize(vNormal);
  vec3 view = normalize(vec3(0.0, 0.0, 5.5) - vPosition);
  vec3 reflected = reflect(-view, normal);
  float edge = pow(1.0 - max(dot(normal, view), 0.0), 3.0);

  // Broad and narrow reflected lights make the satin surface read at small sizes.
  float overhead = smoothstep(-0.24, 0.71, reflected.y + reflected.x * 0.26);
  float softbox = exp(-13.0 * abs(reflected.x * 0.83 + reflected.y * 0.5 + 0.34));
  float rim = pow(max(dot(reflected, vec3(-0.48, 0.62, 0.62)), 0.0), 15.0);
  float green = exp(-13.0 * abs(reflected.x - reflected.y * 0.64 - 0.54));
  green *= smoothstep(-0.3, 0.95, reflected.z);

  vec3 metal = vec3(0.045, 0.052, 0.060);
  metal += overhead * vec3(0.31, 0.34, 0.38);
  metal += softbox * vec3(0.43, 0.44, 0.41);
  metal += rim * vec3(0.58, 0.61, 0.63);
  metal += green * vec3(0.24, 0.31, 0.065);
  metal += edge * vec3(0.14, 0.16, 0.18);

  gl_FragColor = vec4(pow(clamp(metal, 0.0, 1.0), vec3(0.75)), 1.0);
}
`;function L(t,r){const e=1.31+.16*Math.cos(3*t+.55),o=.53+.84*Math.sin(2*t+.56),h=Math.sign(Math.cos(r))*Math.pow(Math.abs(Math.cos(r)),.52)*.265,n=Math.sign(Math.sin(r))*Math.pow(Math.abs(Math.sin(r)),.64)*.105,s=h*Math.cos(o)-n*Math.sin(o);return[(e+s)*Math.cos(t),(e*.86+s)*Math.sin(t),.22*Math.sin(t+.78)+.19*Math.cos(2*t)+h*Math.sin(o)+n*Math.cos(o)]}function C(){const e=Math.PI*2,o=new Float32Array(4608*6),h=new Uint16Array(4608*6);for(let n=0;n<128;n+=1)for(let s=0;s<36;s+=1){const f=n*e/128,m=s*e/36,v=.001,M=L(f-v,m),A=L(f+v,m),P=L(f,m-v),S=L(f,m+v),a=A[0]-M[0],w=A[1]-M[1],g=A[2]-M[2],x=S[0]-P[0],E=S[1]-P[1],c=S[2]-P[2],T=w*c-g*E,y=g*x-a*c,R=a*E-w*x,b=Math.hypot(T,y,R),u=n*36+s;o.set([...L(f,m),T/b,y/b,R/b],u*6);const F=(n+1)%128*36,d=(s+1)%36;h.set([u,F+s,F+d,u,F+d,n*36+d],u*6)}return{vertices:o,indices:h}}function U(t,r,e){const o=t.createShader(r);return o?(t.shaderSource(o,e),t.compileShader(o),t.getShaderParameter(o,t.COMPILE_STATUS)?o:(console.warn("Unable to render the blog cover:",t.getShaderInfoLog(o)),t.deleteShader(o),null)):null}function D(t){const r=t.parentElement;if(!r)return;const e=t.getContext("webgl",{alpha:!0,antialias:!0,powerPreference:"low-power"});if(!e)return;const o=U(e,e.VERTEX_SHADER,N),h=U(e,e.FRAGMENT_SHADER,I),n=e.createProgram();if(!o||!h||!n)return;if(e.attachShader(n,o),e.attachShader(n,h),e.linkProgram(n),e.deleteShader(o),e.deleteShader(h),!e.getProgramParameter(n,e.LINK_STATUS)){console.warn("Unable to link the blog cover:",e.getProgramInfoLog(n));return}const{vertices:s,indices:f}=C(),m=e.createBuffer(),v=e.createBuffer();if(!m||!v)return;e.useProgram(n),e.bindBuffer(e.ARRAY_BUFFER,m),e.bufferData(e.ARRAY_BUFFER,s,e.STATIC_DRAW);const M=e.getAttribLocation(n,"aPosition"),A=e.getAttribLocation(n,"aNormal");e.vertexAttribPointer(M,3,e.FLOAT,!1,24,0),e.vertexAttribPointer(A,3,e.FLOAT,!1,24,12),e.enableVertexAttribArray(M),e.enableVertexAttribArray(A),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,v),e.bufferData(e.ELEMENT_ARRAY_BUFFER,f,e.STATIC_DRAW),e.clearColor(0,0,0,0),e.enable(e.DEPTH_TEST),e.enable(e.CULL_FACE);const P=e.getUniformLocation(n,"uFit"),S=e.getUniformLocation(n,"uAngles"),a=window.matchMedia("(prefers-reduced-motion: reduce)");let w=!1,g=!0,x=!1,E=0,c=0,T=0,y=0,R=0,b=0,u=0;function F(l){if(E=0,!e||!r||!w||document.hidden||!g||!x)return;if(!a.matches&&c&&l-c<30){d();return}a.matches||(T+=c?Math.min(l-c,45)/1e3:0,b+=(y-b)*.07,u+=(R-u)*.07),c=l;const i=a.matches?0:T,p=a.matches?0:u*.15,_=a.matches?0:b*.27;e.uniform3f(S,-.51+p+.1*Math.sin(i*.6),.45+_+.24*Math.sin(i*.37),-.28+.1*Math.sin(i*.49)),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.drawElements(e.TRIANGLES,f.length,e.UNSIGNED_SHORT,0),r.dataset.coverRendered="",a.matches||d()}function d(){w&&!document.hidden&&g&&x&&!E&&(E=window.requestAnimationFrame(F))}const z=new ResizeObserver(([l])=>{if(!g)return;const{width:i,height:p}=l.contentRect;if(!i||!p)return;const _=Math.min(window.devicePixelRatio||1,1.25,730/Math.max(i,p));t.width=Math.round(i*_),t.height=Math.round(p*_),e.viewport(0,0,t.width,t.height),e.uniform2f(P,Math.min(1,p/i),Math.min(1,i/p)),x=!0,d()});z.observe(t),new IntersectionObserver(([l])=>{w=l.isIntersecting,c=0,d()}).observe(r),r.addEventListener("pointermove",l=>{if(l.pointerType==="touch"||a.matches)return;const i=r.getBoundingClientRect();y=((l.clientX-i.left)/i.width-.5)*2,R=((l.clientY-i.top)/i.height-.5)*2}),r.addEventListener("pointerleave",()=>{y=0,R=0}),document.addEventListener("visibilitychange",()=>{c=0,d()}),a.addEventListener("change",()=>{c=0,d()}),t.addEventListener("webglcontextlost",()=>{g=!1,delete r.dataset.coverRendered,z.disconnect()})}const B=document.querySelector("[data-hero-object]");B&&D(B);
