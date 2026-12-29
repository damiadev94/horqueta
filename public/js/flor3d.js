/* Flor de jacarandá en 3D. Se modela por código y se dibuja con luz propia dentro de una textura,
   así el escenario puede tratarla como un plano más: darle foco, sombra y profundidad. */
self.crearFlor = (gl) => {
  const N = Math,
    P = [],
    I = [],
    X = []; // posición+normal, índices; X: v, u, parte, borde
  const malla = (nu, nv, f, parte, cerrado = true) => {
    const base = P.length / 3,
      w = nu + 1;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const q = f(i / nu, j / nv);
        P.push(q[0], q[1], q[2]);
        X.push(j / nv, i / nu, parte, q[3] || 0);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = base + j * w + i,
          b = a + 1,
          c = a + w,
          d = c + 1;
        I.push(a, c, b, b, c, d);
      }
  };
  const eje = (y) => 0.16 * y * y * 0.55 - 0.02,
    mezcla = (a, b, t) => a + (b - a) * t,
    s = (t) => t * t * (3 - 2 * t);
  const lob = [0, 1, 2, 3, 4].map((k) => ({
    a: N.PI / 2 + (k * 2 * N.PI) / 5,
    l: [0.4, 0.4, 0.5, 0.5, 0.4][k],
    ab: [1.5, 1.32, 1.05, 1.05, 1.32][k],
  })); // dos arriba, tres abajo
  malla(
    220,
    96,
    (u, v) => {
      const th = u * 2 * N.PI,
        T = 0.62;
      if (v < T) {
        const t = v / T,
          y = t * 0.98,
          r = mezcla(0.05, 0.2, s(N.min(1, t * 1.15))) * (1 + 0.05 * N.sin(t * 9)) - 0.02 * N.exp(-((t - 0.16) ** 2) / 0.004),
          pl = 1 + 0.035 * N.cos(5 * th) * t;
        return [N.cos(th) * r * 1.08 * pl, y, N.sin(th) * r * 0.9 * pl + eje(y), 0];
      }
      const t = (v - T) / (1 - T);
      let peso = 0,
        L = 0,
        ab = 0,
        dmin = 9;
      for (const o of lob) {
        const d = N.abs(N.atan2(N.sin(th - o.a), N.cos(th - o.a))),
          g = N.exp((-d * d) / 0.11);
        peso += g;
        L += g * o.l;
        ab += g * o.ab;
        dmin = N.min(dmin, d);
      }
      L /= peso;
      ab /= peso;
      const h = dmin / (N.PI / 5),
        perfil = N.pow(N.max(0, 1 - h ** 4), 0.42) * (1 - 0.07 * N.exp((-h * h) / 0.012)),
        largo = mezcla(0.09, L, perfil) * (1 + 0.016 * N.sin(th * 16 + 1) + 0.008 * N.sin(th * 29));
      const e = 26;
      let rr = 0.2,
        y = 0.98,
        fi;
      for (let k = 0; k < e; k++) {
        const q = ((k + 0.5) / e) * t;
        fi = 0.12 + ab * s(N.min(1, q * 1.25)) + 0.35 * N.max(0, q - 0.7) * perfil;
        rr += (N.sin(fi) * largo * t) / e;
        y += (N.cos(fi) * largo * t) / e;
      }
      const on =
        t * t * (0.017 * N.sin(th * 13 + t * 2) + 0.007 * N.sin(th * 23 - t * 3) + 0.03 * h * h * N.sin(th * 5 + 0.4)) +
        0.02 * t * N.cos(h * 3);
      return [N.cos(th) * rr * 1.04 + N.cos(th) * on * 0.3, y + on, N.sin(th) * rr * 0.97 + eje(0.98) + N.sin(th) * on * 0.3, t];
    },
    0,
  );
  malla(
    40,
    14,
    (u, v) => {
      const th = u * 2 * N.PI,
        y = -0.03 + v * 0.15,
        r = mezcla(0.028, 0.068, s(v)) * (1 + 0.12 * N.cos(5 * th) * v);
      return [N.cos(th) * r, y + 0.02 * N.cos(5 * th) * v, N.sin(th) * r + eje(N.max(0, y)), v];
    },
    1,
  ); // cáliz
  malla(
    14,
    16,
    (u, v) => {
      const th = u * 2 * N.PI,
        y = -0.34 + v * 0.33,
        r = 0.017 + 0.012 * v;
      return [N.cos(th) * r + (1 - v) ** 2 * 0.1, y, N.sin(th) * r + eje(0) - (1 - v) ** 2 * 0.05, v];
    },
    1,
  );
  for (let k = 0; k < 5; k++)
    malla(
      8,
      18,
      (u, v) => {
        const th = u * 2 * N.PI,
          a = k * 1.3 + 0.4,
          r = (k === 4 ? 0.013 : 0.009) + (v > 0.9 ? 0.02 : 0),
          y = 0.3 + v * (k === 4 ? 0.86 : 0.62);
        return [N.cos(a) * (0.05 + 0.03 * v) + N.cos(th) * r, y, N.sin(a) * (0.05 + 0.03 * v) + N.sin(th) * r + eje(y), v];
      },
      2,
    );
  const gotas = [
    [0.9, 0.66, 0.2],
    [2.3, 0.8, 0.55],
    [4.1, 0.84, 0.45],
    [5.2, 0.5, 0.3],
    [3.6, 0.92, 0.3],
  ]; // rocío: esferas chicas sobre la piel
  const n = P.length / 3,
    Nn = new Float32Array(n * 3);
  for (let k = 0; k < I.length; k += 3) {
    const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3],
      ux = P[b] - P[a],
      uy = P[b + 1] - P[a + 1],
      uz = P[b + 2] - P[a + 2],
      vx = P[c] - P[a],
      vy = P[c + 1] - P[a + 1],
      vz = P[c + 2] - P[a + 2],
      x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx;
    for (const q of [a, b, c]) {
      Nn[q] += x;
      Nn[q + 1] += y;
      Nn[q + 2] += z;
    }
  }
  for (let j = 0; j <= 96; j++)
    for (let c = 0; c < 3; c++) {
      const a = j * 221 * 3 + c,
        b = (j * 221 + 220) * 3 + c,
        m = Nn[a] + Nn[b];
      Nn[a] = Nn[b] = m;
    } // cierra la costura
  const D = new Float32Array(n * 10);
  for (let k = 0; k < n; k++) {
    D.set([P[k * 3], P[k * 3 + 1] - 0.55, P[k * 3 + 2], Nn[k * 3], Nn[k * 3 + 1], Nn[k * 3 + 2], ...X.slice(k * 4, k * 4 + 4)], k * 10);
  }
  const pr = gl.createProgram(),
    sh = (t, c) => {
      const q = gl.createShader(t);
      gl.shaderSource(q, '#version 300 es\nprecision highp float;' + c);
      gl.compileShader(q);
      if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(q));
      gl.attachShader(pr, q);
    };
  sh(
    gl.VERTEX_SHADER,
    `layout(location=0) in vec3 p; layout(location=1) in vec3 nn; layout(location=2) in vec4 x; uniform mat3 M; uniform float esc,abre; out vec3 n,w,o; out vec4 q;
void main(){ vec3 a=p; float f=x.z<.5?x.w:0.; a.y+=f*f*(1.-abre)*.34; a.xz*=1.-f*(1.-abre)*.42; w=M*a; n=M*nn; o=p; q=x; gl_Position=vec4(w.xy*esc,-w.z*.3,1.-w.z*.16); }`,
  );
  sh(
    gl.FRAGMENT_SHADER,
    `in vec3 n,w,o; in vec4 q; out vec4 s; uniform vec3 luz,cielo,suelo,sol; uniform float dorso;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
void main(){ vec3 N=normalize(n); bool fuera=gl_FrontFacing; if(!fuera)N=-N; float v=q.x,u=q.y,t=q.w,ang=u*6.28318; vec2 g=vec2(ang*9.,v*26.); float a1=ru(g),a2=ru(g*2.7+7.),a3=ru(g*6.1);
  vec3 dx=dFdx(w),dy=dFdy(w); float al=a1*.55+a2*.3+a3*.15; vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 gr=sign(det)*(dFdx(al)*r1+dFdy(al)*r2); if(q.z<.5) N=normalize(abs(det)*N-gr*.0075);
  vec3 c; float tr=.0,br=.18;
  if(q.z<.5){ float vet=pow(.5+.5*cos(ang*30.+sin(v*14.)*.7+a1*1.4),9.); vec3 tubo=mix(vec3(.33,.20,.70),vec3(.45,.31,.83),smoothstep(.0,.6,v)), lob=mix(vec3(.53,.40,.86),vec3(.68,.57,.95),t);
    c=mix(tubo,lob,smoothstep(.55,.72,v)); c*=1.-.16*vet*(1.-t*.55); c=mix(c,c*vec3(1.1,.92,1.08),a2*.35);
    if(!fuera){ float ga=smoothstep(.42,0.,t); c=mix(lob*1.02,vec3(.97,.92,.95),ga*.92); float ve=pow(.5+.5*cos(ang*34.+a1*1.1),14.)*smoothstep(.62,.05,t); c=mix(c,vec3(.42,.22,.68),ve*.6); c*=mix(.5,1.,smoothstep(.25,.66,v)); }
    tr=mix(.42,.95,t); br=.3; } else if(q.z<1.5){ c=mix(vec3(.24,.25,.12),vec3(.34,.24,.32),v)*(.8+.4*a2); } else { c=mix(vec3(.93,.87,.72),vec3(1.,.8,.42),smoothstep(.86,.95,v)); tr=.4; }
  vec3 L=normalize(luz),V=vec3(0,0,1),Hh=normalize(L+V); float d=dot(N,L), dif=clamp((d+.35)/1.35,0.,1.); dif=dif*dif*.55+dif*.45; float at=pow(clamp(-d*.9+.18,0.,1.),1.2)*tr; float fr=pow(1.-clamp(dot(N,V),0.,1.),3.);
  vec3 am=mix(suelo,cielo,N.y*.5+.5); vec3 k=c*(am+sol*dif)+c*c*sol*at*vec3(1.25,.85,1.3)*1.15+fr*mix(c,cielo,.5)*.3+pow(clamp(dot(N,Hh),0.,1.),18.)*br*sol*.22;
  k=k/(1.+max(max(k.r,k.g),k.b)*.22)*1.16; s=vec4(pow(clamp(k,0.,1.),vec3(.92)),1.); }`,
  );
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  const U = (k) => gl.getUniformLocation(pr, k),
    u = {};
  for (const k of ['M', 'esc', 'abre', 'luz', 'cielo', 'suelo', 'sol']) u[k] = U(k);
  const va = gl.createVertexArray();
  gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW);
  [
    [0, 3, 0],
    [1, 3, 12],
    [2, 4, 24],
  ].forEach(([l, c, o]) => {
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, c, gl.FLOAT, false, 40, o);
  });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const destino = (lado) => {
    const m = N.min(4, gl.getParameter(gl.MAX_SAMPLES)),
      rb = (f) => {
        const r = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, r);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, m, f, lado, lado);
        return r;
      },
      a = gl.createFramebuffer(),
      b = gl.createFramebuffer(),
      t = gl.createTexture();
    gl.bindFramebuffer(gl.FRAMEBUFFER, a);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb(gl.RGBA8));
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb(gl.DEPTH_COMPONENT24));
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, N.floor(N.log2(lado)) + 1, gl.RGBA8, lado, lado);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { a, b, t, w: lado, h: lado, invertida: 1 };
  };
  const giro = (x, y, z) => {
    const a = N.cos(x),
      b = N.sin(x),
      c = N.cos(y),
      d = N.sin(y),
      e = N.cos(z),
      f = N.sin(z); // Z·X·Y, por columnas
    return [e * c - f * b * d, f * c + e * b * d, -a * d, -f * a, e * a, b, e * d + f * b * c, f * d - e * b * c, a * c];
  };
  const LUZ = {
    dia: { luz: [-0.55, 0.75, 0.5], cielo: [0.62, 0.6, 0.82], suelo: [0.42, 0.3, 0.5], sol: [1, 0.93, 0.86] },
    tarde: { luz: [-0.8, 0.3, -0.15], cielo: [0.55, 0.45, 0.75], suelo: [0.42, 0.24, 0.4], sol: [1.35, 0.84, 0.5] },
    noche: { luz: [0.35, 0.8, 0.35], cielo: [0.3, 0.3, 0.6], suelo: [0.24, 0.15, 0.3], sol: [1.15, 0.78, 0.42] },
  };
  return {
    destino,
    giro,
    LUZ,
    triangulos: I.length / 3,
    pintar(d, m, { esc = 0.98, abre = 1, luz = LUZ.dia } = {}) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, d.a);
      gl.viewport(0, 0, d.w, d.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(pr);
      gl.uniformMatrix3fv(u.M, false, m);
      gl.uniform1f(u.esc, esc);
      gl.uniform1f(u.abre, abre);
      for (const k of ['luz', 'cielo', 'suelo', 'sol']) gl.uniform3fv(u[k], luz[k]);
      gl.bindVertexArray(va);
      gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, d.a);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, d.b);
      gl.blitFramebuffer(0, 0, d.w, d.h, 0, 0, d.w, d.h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, d.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
    },
  };
};
