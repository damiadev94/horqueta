/* Escenario por capas. Cada imagen es un plano a una distancia real de la cámara (z): tamaño, velocidad y
   desenfoque salen de esa distancia. El scroll (`s`, en pantallas) decide cámara, foco, flor y palabras.
   Archivos: letras.js trae los títulos dibujados; flor3d.js, la flor; este archivo, el guion y el dibujo. */
{
  const $ = (q) => document.querySelector(q),
    $$ = (q) => [...document.querySelectorAll(q)],
    lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    mez = (a, b, t) => a + (b - a) * t;
  const ese = (t) => t * t * (3 - 2 * t),
    tramo = (s, a, b) => ese(lim((s - a) / (b - a))),
    ventana = (s, a, b, c, d) => tramo(s, a, b) * (1 - tramo(s, c, d));
  const QUIETO = matchMedia('(prefers-reduced-motion:reduce)').matches,
    PRUEBA = /#prueba/.test(location.hash),
    CHICO = Math.min(screen.width, innerWidth) < 760;
  // curva suave que pasa por los puntos sin pasarse: el tiempo frena donde hay algo para leer
  const curva = (...P) => {
    const n = P.length,
      d = [],
      m = [];
    for (let i = 0; i < n - 1; i++) d[i] = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]);
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    return (x) => {
      if (x <= P[0][0]) return P[0][1];
      if (x >= P[n - 1][0]) return P[n - 1][1];
      let i = 0;
      while (x > P[i + 1][0]) i++;
      const h = P[i + 1][0] - P[i][0],
        t = (x - P[i][0]) / h,
        u = t * t,
        v = u * t;
      return (2 * v - 3 * u + 1) * P[i][1] + (v - 2 * u + t) * h * m[i] + (3 * u - 2 * v) * P[i + 1][1] + (v - u) * h * m[i + 1];
    };
  };

  /* ---------- Guion ---------- */
  const FIN = 16.4,
    B = -34,
    X3 = 26,
    Y4 = -8,
    Y5 = -60; // dónde vive cada escena en el mundo
  const CAM = {
    x: curva(
      [0, 0],
      [0.8, 0],
      [2.3, -1.2],
      [3.1, -1.22],
      [4.6, 0],
      [6.35, 0.1],
      [7.9, X3],
      [9, X3 + 0.1],
      [13.2, X3 + 0.1],
      [14.3, X3 + 0.15],
      [15.6, X3 + 1.7],
      [FIN, X3 + 1.75],
    ),
    y: curva(
      [0, 0],
      [0.8, 0],
      [2.3, -1.02],
      [2.75, -1.05],
      [3.2, -1.5],
      [4.9, B + 1.1],
      [5.5, B],
      [6.4, B - 0.08],
      [7.9, B],
      [9, B + 0.1],
      [10.5, Y4],
      [11.75, Y4 + 0.25],
      [13.2, Y5],
      [14.3, Y5],
      [15.6, Y5 + 0.35],
      [FIN, Y5 + 0.35],
    ),
    z: curva(
      [0, 0],
      [0.8, 0.5],
      [2.3, 6.35],
      [3.1, 6.6],
      [3.4, 6.6],
      [6.4, 7.05],
      [7.2, 6.3],
      [7.9, 6.75],
      [9, 7.05],
      [10.5, 6.7],
      [11.75, 7.1],
      [13.2, 6.7],
      [14.3, 6.95],
      [15.6, 9.2],
      [FIN, 9.3],
    ),
    foco: curva(
      [0, 10],
      [1.2, 9],
      [2.2, 2.05],
      [4.7, 2.05],
      [5.4, 6],
      [6.4, 5.8],
      [6.9, 2.4],
      [7.3, 2.4],
      [7.95, 5.9],
      [9, 5.7],
      [9.5, 2.1],
      [10.45, 2.3],
      [11.05, 14.5],
      [11.7, 14],
      [12.2, 2.1],
      [12.7, 2.1],
      [13.3, 5.7],
      [14.1, 5.6],
      [15.2, 11.5],
      [FIN, 10.8],
    ),
  };
  const HORA = curva(
    [0, 6.25],
    [2, 8],
    [3, 10.5],
    [5.4, 11],
    [6.4, 11.15],
    [7.9, 15],
    [9, 15.2],
    [10.6, 19],
    [11.7, 19.5],
    [13.2, 21],
    [14.3, 21.3],
    [FIN, 22],
  );
  const PARADAS = [
    [0, 'Amanecer'],
    [5.95, 'Feria'],
    [8.45, 'Truco'],
    [11.4, 'Atardecer'],
    [FIN, 'Milonga'],
  ];
  // tramos de la flor: cuándo se suelta, cuándo se apoya, cuánto mide en el aire
  const VUELO = [
    [2.95, 5.35, 0.5],
    [6.35, 7.95, 0.5],
    [8.95, 13.35, 0.62],
  ];
  const TITULOS = {
    jacaranda: { cara: '#2b1866', petalo: '#7a4fe0' },
    claro: { cara: '#fff6ee', petalo: '#c3a8ff', sombra: 'rgba(20,8,52,.62)' },
    tarde: { cara: '#56133f', petalo: '#56133f' },
  };
  const ORDEN = ['cara', 'petalo'];

  /* ---------- Títulos en el documento (los que no viven entre capas) ---------- */
  $$('[data-letra]').forEach((n) => {
    const L = LETRAS[n.dataset.letra],
      c = TITULOS[n.dataset.color || 'claro'];
    n.innerHTML = `<svg viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true">${ORDEN.map((k) => `<path class="l-${k}" d="${L[k]}" fill="${c[k]}" fill-rule="evenodd"/>`).join('')}</svg>`;
  });

  const lienzo = $('#gl'),
    gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (gl)
    try {
      iniciar();
    } catch (e) {
      console.error(e);
      sinEscena();
    }
  else sinEscena();
  function sinEscena() {
    document.documentElement.classList.add('sin-escena');
  }

  function iniciar() {
    /* ---------- Programas ---------- */
    const programa = (v, f) => {
      const p = gl.createProgram(),
        sh = (t, c) => {
          const s = gl.createShader(t);
          gl.shaderSource(s, '#version 300 es\nprecision highp float;' + c);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
          gl.attachShader(p, s);
        };
      sh(gl.VERTEX_SHADER, v);
      sh(gl.FRAGMENT_SHADER, f);
      gl.bindAttribLocation(p, 0, 'q');
      gl.linkProgram(p);
      return { p, u: new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(p, k)) }) };
    };
    const PL = programa(
      `in vec2 q; uniform vec4 caja; uniform vec3 giro; uniform vec2 pant; uniform float mas; out vec2 uv;
void main(){ vec2 k=q*(1.+2.*mas)-mas; uv=vec2(k.x,1.-k.y); vec2 p=(k-.5)*caja.zw; p.x*=giro.z; p=vec2(p.x*giro.x-p.y*giro.y,p.x*giro.y+p.y*giro.x)+caja.xy; gl_Position=vec4(p.x*2./pant.x,p.y*2./pant.y,0.,1.); }`,
      `
in vec2 uv; out vec4 sal; uniform sampler2D t; uniform vec2 px,tex; uniform float r,T,viento,alfa,luz,espejo,inv; uniform vec4 bruma,ancla,sombra; uniform vec4 fil;
vec4 toma(vec2 u,float l){ if(espejo>.5)u.x=1.-u.x; if(inv>.5)u.y=1.-u.y; vec2 b=smoothstep(vec2(0.),max(vec2(.0012),fil.xz),u)*smoothstep(vec2(0.),max(vec2(.0012),fil.yw),1.-u); return textureLod(t,u,l)*b.x*b.y; }
void main(){ vec2 u=uv; if(viento>0.){ float f=smoothstep(ancla.z,ancla.w,distance(u*vec2(1.6,1.),ancla.xy*vec2(1.6,1.)));
  u.x+=viento*f*(sin(T*.9+u.x*4.+u.y*3.)*.0062+sin(T*2.6+u.x*19.+u.y*12.)*.0014); u.y+=viento*f*(sin(T*.73+u.x*5.)*.0034+sin(T*3.1+u.x*23.-u.y*17.)*.0011); }
  vec4 c; float base=log2(max(tex.x*px.x,1.));
  if(r<.8) c=toma(u,max(0.,base-.4)); else { c=vec4(0.); float l=max(base,log2(max(r*px.x*tex.x*.45,1.))); float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.283;
    for(int i=0;i<16;i++){ float a=float(i)*2.39996+g*.22, d=sqrt((float(i)+.5)/16.)*r; c+=toma(u+vec2(cos(a),sin(a))*d*px,l); } c/=16.; }
  c.rgb=mix(c.rgb*luz,bruma.rgb*c.a,bruma.a); c.rgb=mix(c.rgb,c.rgb*sombra.rgb,sombra.a); sal=c*alfa; }`,
    );
    const FI = programa(
      `in vec2 q; out vec2 uv; void main(){ uv=q; gl_Position=vec4(q*2.-1.,0.,1.); }`,
      `
in vec2 uv; out vec4 sal; uniform sampler2D t; uniform vec2 pant; uniform vec4 sol; uniform vec3 rayo; uniform vec2 velo; uniform float T,brillo,vin,dpr; 
float rnd(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 esc(vec2 u,float l){ return textureLod(t,clamp(u,.001,.999),l).rgb; }
vec3 borrosa(vec2 u,float r){ vec3 c=vec3(0.); float g=rnd(gl_FragCoord.xy)*.5; for(int i=0;i<12;i++){ float a=float(i)*2.39996+g,d=sqrt((float(i)+.5)/12.)*r; c+=esc(u+vec2(cos(a),sin(a))*d/pant,min(4.,log2(1.+r*.35))); } return c/12.; }
// velo: hacia abajo la escena se desenfoca y se oscurece de a poco; el texto se apoya ahí, sin cajas
void main(){ vec2 P=uv*pant; vec3 c=esc(uv,0.); float cubre=0.;
  float m=velo.y*(1.-smoothstep(velo.x*.25,velo.x,uv.y)); if(m>.004){ c=borrosa(uv,m*22.*dpr); float L=dot(c,vec3(.3,.59,.11)); vec3 w=c/(1.+c*1.5)*.6+vec3(.04,.012,.105); c=mix(c,w,m); cubre=m; }
  vec3 h=max(esc(uv,4.)-.74,0.)*.9+max(esc(uv,5.5)-.68,0.)*.7; c+=h*brillo*(1.-cubre*.7);
  if(sol.z>.003){ vec2 dl=(sol.xy-uv)*.055; vec2 u=uv; float a=0.,w=1.; float j=rnd(P)*.9; u+=dl*j; for(int i=0;i<14;i++){ u+=dl; vec3 q=esc(u,3.5); a+=max(dot(q,vec3(.45,.42,.13))-.60,0.)*w; w*=.93; } c+=rayo*a*.2*sol.z*(1.-cubre*.8); float di=length((uv-sol.xy)*vec2(pant.x/pant.y,1.)); c+=rayo*(.30*exp(-di*di*7.)+.13*exp(-di*2.2))*sol.z*(1.-cubre*.7); }
  float ve=length((uv-.5)*vec2(1.05,1.)); c*=1.-vin*smoothstep(.38,.92,ve)*(1.-cubre*.6); c+=(rnd(P+fract(T)*61.)-.5)*.022; sal=vec4(c,1.); }`,
    );

    gl.bindVertexArray(null);
    const cuad = gl.createVertexArray();
    gl.bindVertexArray(cuad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    /* ---------- Texturas ---------- */
    const TX = {},
      textura = (m, w = m.width, h = m.height) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
        gl.generateMipmap(gl.TEXTURE_2D);
        for (const [k, v] of [
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ])
          gl.texParameteri(gl.TEXTURE_2D, k, v);
        return { t, w, h };
      };
    const cargar = (n) =>
      fetch('/img/' + n + (CHICO ? '-m' : '') + '.webp')
        .then((r) => {
          if (!r.ok) throw Error(n + ' ' + r.status);
          return r.blob();
        })
        .then((b) => createImageBitmap(b, { premultiplyAlpha: 'premultiply' }))
        .then((m) => {
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          TX[n] = textura(m);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          m.close();
        });
    const titulo = (n, ancho, color, antes) => {
      const L = LETRAS[n],
        e = ancho / L.w,
        y = antes ? ancho * antes[1] * 1.15 : 0,
        c = document.createElement('canvas');
      c.width = ancho;
      c.height = Math.ceil(L.h * e + y);
      const x = c.getContext('2d');
      if (antes) {
        x.font = `800 ${ancho * antes[1]}px Sansita,Georgia,serif`;
        x.fillStyle = TITULOS[color].cara;
        x.fillText(antes[0], ancho * antes[2], ancho * antes[1] * 1.02);
      }
      x.translate(0, y * (antes ? antes[3] : 1));
      x.scale(e, e);
      if (TITULOS[color].sombra) {
        x.shadowColor = TITULOS[color].sombra;
        x.shadowBlur = ancho * 0.014;
        x.shadowOffsetY = ancho * 0.004;
      }
      for (const k of ORDEN) {
        x.fillStyle = TITULOS[color][k];
        x.fill(new Path2D(L[k]), 'evenodd');
      }
      return textura(c);
    };
    const disco = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const x = c.getContext('2d'),
        g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, '#fffbe6');
      g.addColorStop(0.3, '#ffe9a8');
      g.addColorStop(0.36, 'rgba(255,196,96,.55)');
      g.addColorStop(1, 'rgba(255,150,60,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 256);
      return textura(c);
    };
    const ave = () => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 64;
      const x = c.getContext('2d');
      x.fillStyle = '#3a2468';
      x.fill(new Path2D('M4 8C26 4 48 18 64 44C80 18 102 4 124 8C102 14 84 34 68 60L64 62L60 60C44 34 26 14 4 8Z'));
      return textura(c);
    };
    // la flor: una textura viva que se redibuja al girar, y siete poses fijas para los pétalos que vuelan
    const FLOR = crearFlor(gl),
      guia = FLOR.destino(CHICO ? 384 : 640);
    TX.guia = guia;
    for (let i = 0; i < 7; i++) {
      const d = FLOR.destino(128);
      FLOR.pintar(d, FLOR.giro(i * 1.7 + 0.4, i * 2.3, i * 0.9), { esc: 1.02, abre: 0.55 + (i % 3) * 0.22 });
      TX['p' + i] = d;
    }

    /* ---------- Video: solo la milonga, donde hace falta gente que baile ---------- */
    const video = document.createElement('video');
    Object.assign(video, {
      muted: true,
      loop: true,
      playsInline: true,
      preload: 'none',
      src: '/video/milonga' + (CHICO ? '-m' : '') + '.mp4',
    });
    let vNuevo = false;
    const vAviso = () => {
      vNuevo = true;
      video.requestVideoFrameCallback?.(vAviso);
    };
    function verVideo(s) {
      if (QUIETO) return;
      if (s > 9.5 && video.preload === 'none') {
        video.preload = 'auto';
        video.load();
        video.requestVideoFrameCallback
          ? video.requestVideoFrameCallback(vAviso)
          : video.addEventListener('timeupdate', () => (vNuevo = true));
      }
      const va = s > 12.2;
      if (va && video.paused) video.play().catch(() => {});
      if (!va && !video.paused) video.pause();
      if (va && vNuevo && video.readyState > 1) {
        vNuevo = false;
        gl.bindTexture(gl.TEXTURE_2D, TX.milonga?.t ?? null);
        if (!TX.milonga) return;
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        TX.milonga.w = video.videoWidth;
        TX.milonga.h = video.videoHeight;
      }
    }

    /* ---------- Planos ---------- */
    let CAPAS = [],
      META = [],
      W,
      H,
      asp,
      vertical,
      alto5,
      escala = 1,
      dpr = 1,
      fbo,
      fTex;
    const SOLM = 0.62;
    const COLGADA = { x: -1.86, y: -1.12, z: 8.65 };
    const FORMA = {
      arbol: 1.917,
      banco: 2.07,
      lejos: 6.8,
      pradera: 6.2,
      piso: 8,
      rama: 1.333,
      cielo: 1.778,
      masa: 0.667,
      'racimo-1': 1.1,
      'racimo-2': 1.1,
      'racimo-3': 1.1,
      'libros-fondo': 1.333,
      'libros-frente': 1.333,
      'truco-mesa': 1.333,
      'truco-manos': 1.333,
      'tarde-cielo': 1.778,
      'tarde-parque': 1672 / 791,
      copa: 1672 / 436,
      milonga: 1.778,
      bandoneon: 1.333,
    }; // proporción, por si la imagen todavía no llegó
    function armar() {
      const e = Math.max(1, asp / 1.78),
        v = vertical;
      CAPAS = [];
      const pon = (t, x, y, z, w, o = {}) => CAPAS.push({ t, x, y, z, w, h: w / (FORMA[t] || TX[t].w / TX[t].h), a: -1, b: 99, ...o });
      TX.sol ??= disco();
      TX.ave ??= ave();
      if (TX.tv !== v) {
        TX.tv = v;
        TX.jac = titulo('jacaranda', CHICO ? 1500 : 2600, 'jacaranda', ['Todo pasa abajo del', v ? 0.064 : 0.044, 0.082, v ? 0.92 : 0.86]);
      }
      TX.lib ??= titulo('libro', CHICO ? 1000 : 1900, 'claro');
      TX.tru ??= titulo('truco', CHICO ? 1000 : 1900, 'claro');
      TX.ata ??= titulo('atardece', CHICO ? 1100 : 2200, 'tarde');
      TX.mil ??= titulo('milonga', CHICO ? 1100 : 2200, 'claro');
      // 1 · amanecer
      const u = { b: 4.3 };
      pon('cielo', 0, 5, 60, 118 * e, { ...u, sigue: 0.6 });
      pon('sol', v ? -1.6 : -3.4, -0.4, 40, 15, { ...u, amanece: 1 });
      pon('lejos', 0, -2.75, 30, 58 * e, { ...u, bruma: [0.95, 0.74, 0.7, 0.34] });
      pon('arbol', -11.5, -0.6, 24, 15, { ...u, viento: 0.6, bruma: [0.9, 0.7, 0.76, 0.46] });
      pon('arbol', 12.6, -0.9, 21, 13, { ...u, viento: 0.6, espejo: 1, bruma: [0.82, 0.7, 0.88, 0.36] });
      pon('pradera', 0, -5, 14, 31 * e, { ...u, bruma: [0.98, 0.76, 0.62, 0.16], filo: [0, 0, 0.05, 0] });
      // sombra larga: el sol sale atrás del árbol y la tira hacia nosotros
      pon('arbol', 0.35, -4.16, 9.98, 10.4, { ...u, h: 2.7, luz: 0, invertido: 1, alfa: 0.34, suave: 1, bruma: [0.2, 0.09, 0.34, 1] });
      pon('jac', v ? -0.12 : -0.2, v ? 3.1 : 2.95, 17, v ? 5.7 : Math.min(19.4, 17 * 0.8 * asp * 0.8), { ...u, esT: 1 });
      pon('arbol', 0.15, -2.98, 10.02, 8.2, { ...u, h: 0.62, luz: 0, sombraPiso: 1, alfa: 0.38 });
      pon('arbol', 0, -0.7, 10, 8.82, { ...u, viento: 1 });
      pon('banco', -1.98, -2.88, 9.7, 1.0, u);
      pon('arbol', v ? -5.6 : -6.6, 0.1, 4.9, 8.4, { ...u, viento: 1.3, luz: 0.62, bruma: [0.32, 0.2, 0.52, 0.18] });
      pon('arbol', v ? 6 : 7.3, -0.3, 4.2, 8.4, { ...u, viento: 1.3, luz: 0.56, espejo: 1, bruma: [0.3, 0.18, 0.5, 0.2] });
      pon('piso', 0, v ? -1 : -0.98, 2.7, v ? 3.4 : 4.7 * e, { ...u, viento: 0.5 });
      pon('rama', v ? 0.5 : 1.46 * e, v ? 0.72 : 0.54, 2.15, v ? 1.35 : 1.62, { ...u, viento: 1.6, ancla: [1, 0.1, 0.1, 1.3] });
      // follaje que tapa el paso de una escena a otra: una columna sin huecos de 'arriba' a 'abajo', con las puntas desvanecidas
      const masas = (x, arriba, abajo, z, a, b, l0, l1, n) => {
        const w = 14 * e,
          h = w / FORMA.masa,
          k = Math.max(1, Math.ceil((arriba - abajo - h) / (h * 0.78)) + 1),
          paso = k > 1 ? (arriba - abajo - h) / (k - 1) : 0;
        for (let i = 0; i < k; i++)
          pon('masa', x, k > 1 ? arriba - h / 2 - i * paso : (arriba + abajo) / 2, z - i * 0.02, w, {
            a,
            b,
            luz: mez(l0, l1, k > 1 ? i / (k - 1) : 0),
            espejo: i % 2,
            filo: [0, 0, 0.09, 0.09],
            ...(k === 1 ? { h: arriba - abajo } : {}),
          });
        for (let i = 0; i < n; i++) {
          const g = i * 2.4,
            zz = z - 6.1 + ((i * 0.37) % 1) * 3.4,
            u = (i + 0.7) / n;
          pon(
            'racimo-' + ((i % 3) + 1),
            x + Math.sin(g) * (zz - z + 7.1) * (v ? 0.34 : 0.62),
            mez(arriba - 2.5, abajo + 2.5, u),
            zz,
            (0.24 + ((i * 0.61) % 1) * 0.34) * (zz - z + 7.1) * 0.5,
            { a, b, luz: mez(l0, l1, u), giro: g },
          );
        }
      };
      masas(0, -5.6, -31.4, 13.5, 3, 5.7, 0.96, 0.96, 20);
      // 2 · feria
      const w = (v ? 10.4 : 10) * e,
        h = w * 0.75,
        arr = B + 3.95,
        f = { a: 4.2, b: 7.6 };
      pon('libros-fondo', 0.1, B + 0.75, 17.4, 17.6 * e, { ...f, luz: 0.86, oscurece: 0.45, filo: [0, 0.16, 0, 0] });
      pon('lib', v ? -0.05 : 0.05, B + (v ? 1.8 : 1.84), 15.1, v ? 3.35 : Math.min(6.7, (6.7 * asp) / 1.12), f);
      pon('libros-frente', -0.52 * e, arr - h / 2, 12.95, w, { ...f, filo: [0, 0.07, 0, 0] });
      // paneo: parque borroso, troncos que pasan pegados a la cámara
      const p = { a: 6.3, b: 8.2 };
      pon('tarde-parque', 13, B + 0.6, 24, 40 * e, { ...p, luz: 1.12, bruma: [0.86, 0.9, 0.78, 0.22] });
      for (const [x, z, k, q] of [
        [6.2, 9.4, 6.5, 0],
        [11, 8.6, 5, 1],
        [15.4, 10, 7.5, 0],
        [20.4, 8.9, 5.4, 1],
      ])
        pon('arbol', x, B + 0.5, z, k, { ...p, espejo: q, luz: 0.55, bruma: [0.2, 0.12, 0.34, 0.35] });
      // 3 · truco
      const g = { a: 6.9, b: 10.3 },
        tw = (v ? 11.6 : 10.4) * e,
        ty = B - 0.15;
      pon('truco-mesa', X3, ty, 13, tw, { ...g, filo: [0.09, 0, 0.16, 0] });
      pon(
        'tru',
        X3 - (v ? 0 : 0.15 + 0.57 * lim((asp - 0.9) / 0.7)),
        ty + (v ? 1.05 : 1.17),
        12.95,
        v ? 2.75 : Math.min(4.45, 3.6 * asp),
        g,
      );
      pon('truco-manos', X3, ty, 12.8, tw * 0.985, { ...g, filo: [0.05, 0, 0.2, 0] });
      masas(X3, -9, -32.4, 14.4, 8.7, 10.7, 0.98, 0.98, 16);
      pon('arbol', X3 - 1.4, -13.6, 11, 12, { a: 9.2, b: 10.9, viento: 1, luz: 0.7, bruma: [0.3, 0.16, 0.4, 0.2] });
      // 4 · atardecer
      const t = { a: 9.7, b: 12.9 };
      pon('tarde-cielo', X3, Y4 + 3.4, 62, 104 * e, { ...t, sigue4: 1 });
      pon('sol', X3 - (v ? 3 : 17), Y4 + 2.5, 58, 13, { ...t, sol: 1 });
      pon(
        'ata',
        X3 + 1.2 * lim((asp - 0.9) / 0.7),
        Y4 + (v ? 4 : 4.45 + 4.6 * (e - 1)),
        23.2,
        v ? 5.1 : Math.min(13.4, (13.4 * asp) / 1.4) / e,
        t,
      );
      pon('tarde-parque', X3, Y4 - 1.95, 22, 24.6 * e, { ...t, bruma: [0.95, 0.6, 0.45, 0.1] });
      pon('copa', X3, Y4 - 1.55, 11.6, 8.8 * e, { ...t, filo: [0, 0, 0, 0.3], viento: 0.9, ancla: [0.5, 1.1, 0.1, 1.2] });
      pon('rama', X3 + (v ? 0.55 : 1.5 * e), Y4 + (v ? 0.8 : 0.62), 8.75, v ? 1.3 : 1.5, {
        ...t,
        viento: 1.4,
        luz: 0.72,
        bruma: [0.6, 0.22, 0.3, 0.2],
        ancla: [1, 0.1, 0.1, 1.3],
      });
      // baja la noche
      masas(X3, Y4 - 1.7, Y5 + 2.7, 13.2, 11.3, 13.4, 0.92, 0.36, 26);
      // 5 · milonga: el video baila atrás, desenfocado, hasta que el foco lo encuentra
      const n = { a: 12.6, b: 99 },
        bw = (alto5 ? 7.4 : 8.9) * e,
        my5 = Y5 + (alto5 ? -0.35 : 0.62);
      pon('milonga', X3 + 1.3, Y5 + 0.5, 20, (alto5 ? 24 : 20.4) * e, n);
      pon(
        'mil',
        X3 + (alto5 ? 0.1 : 3.1),
        Y5 + (alto5 ? 2.5 : 1.85),
        14.6,
        alto5 ? Math.min(5.2, 6.5 * asp) : Math.min(4.3, (4.3 * asp) / 1.7),
        { ...n, b: 15.3, esM: 1 },
      );
      pon('bandoneon', X3 - (alto5 ? -0.45 : 0.75), my5, 12.6, bw, { ...n, luz: 1.05, esB: alto5, filo: [0, 0, alto5 ? 0.2 : 0, 0] });
      META = [
        COLGADA,
        { x: -0.52 * e + (0.552 - 0.5) * w, y: arr - 0.672 * h, z: 12.94, w: 1.15, g: [0.95, 0.5, 2.05] },
        { x: X3 + (0.442 - 0.5) * tw, y: ty + (0.5 - 0.645) * tw * 0.75, z: 12.99, w: 0.95, g: [1.0, -0.4, 2.7] },
        { x: X3 - (alto5 ? -0.45 : 0.75) + (0.41 - 0.5) * bw, y: my5 + (0.5 - 0.79) * bw * 0.75, z: 12.59, w: 0.82, g: [0.9, 0.7, 2.2] },
      ];
      META[0].w = 0.4;
      META[0].g = [-0.35, 0.5, 2.95];
      CAPAS.sort((a, b) => b.z - a.z);
    }
    const PET = [...Array(QUIETO ? 0 : CHICO ? 26 : 44)].map((_, i) => ({
      x: Math.sin(i * 91.7) * 0.5,
      y: (i * 0.618) % 1,
      d: 0.6 + ((i * 0.37) % 1) ** 2 * 9,
      v: 0.045 + ((i * 0.23) % 1) * 0.05,
      g: i,
      t: 'p' + (i % 7),
      w: 0.09 + ((i * 0.77) % 1) * 0.09,
    }));

    function medir() {
      dpr = Math.min(devicePixelRatio || 1, CHICO ? 1.75 : 1.5) * escala;
      W = lienzo.width = Math.round(lienzo.clientWidth * dpr);
      H = lienzo.height = Math.round(lienzo.clientHeight * dpr);
      asp = W / H;
      vertical = asp < 0.8;
      alto5 = asp < 1.3;
      if (fTex) gl.deleteTexture(fTex);
      fTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, fTex);
      gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(W, H))) + 1, gl.RGBA8, W, H);
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      fbo ??= gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    /* ---------- Dibujo ---------- */
    let viento = 1,
      mx = 0,
      my = 0,
      tx = 0,
      ty = 0,
      solP = [0, 0],
      solM = [0, 0];
    const U = PL.u;
    function plano(c, cx, cy, d, r, o, osc = 0) {
      const t = TX[c.t];
      if (!t || o <= 0.003) return;
      const k = H / (0.8 * d),
        w = c.w * k,
        h = c.h * k,
        x = (c.x - cx) * k,
        y = (c.y - cy) * k,
        R = Math.hypot(w, h) / 2 + r;
      if (
        Math.abs(x) - R > W / 2 ||
        Math.abs(y) - R > H / 2 ||
        (Math.abs(x) - w / 2 - r > W / 2 && !c.giro) ||
        (Math.abs(y) - h / 2 - r > H / 2 && !c.giro)
      )
        return;
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      gl.uniform4f(U.caja, x, y, w, h);
      const a = c.giro || 0;
      gl.uniform3f(U.giro, Math.cos(a), Math.sin(a), 1);
      gl.uniform1f(U.mas, Math.min(0.5, r / Math.min(w, h) + 0.012));
      gl.uniform2f(U.px, 1 / w, 1 / h);
      gl.uniform2f(U.tex, t.w, t.h);
      gl.uniform1f(U.r, r);
      gl.uniform1f(U.inv, t.invertida || c.invertido || 0);
      gl.uniform1f(U.viento, QUIETO ? 0 : (c.viento || 0) * viento);
      gl.uniform1f(U.alfa, o);
      gl.uniform1f(U.luz, c.luz ?? 1);
      gl.uniform1f(U.espejo, c.espejo || 0);
      gl.uniform4f(U.bruma, ...(c.bruma || [0, 0, 0, 0]));
      gl.uniform4f(U.fil, ...(c.filo || [0, 0, 0, 0]));
      gl.uniform4f(U.sombra, 0.42, 0.33, 0.62, osc);
      gl.uniform4f(U.ancla, ...(c.ancla || [0.515, 0.66, 0.06, 0.95]));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    // al abrir se desprende de la copa y queda flotando cerca; al bajar va siempre un paso adelante de la cámara
    const CERCA = () =>
      alto5
        ? { x: mez(0.14, 0.3, lim((asp - 0.5) / 0.6)), y: vertical ? -0.19 : -0.13, w: vertical ? 0.36 : 0.44 }
        : { x: Math.min(0.92, 0.43 * asp), y: -0.25, w: 0.56 };
    function flota(A, s, T, cx, cy, cz, e) {
      const c = CERCA(),
        k = tramo(s, 0.7, 2.15),
        m = QUIETO ? 0 : 1,
        N = { x: cx + c.x + Math.sin(T * 0.6) * 0.025 * m, y: cy + c.y + Math.sin(T * 0.85) * 0.03 * m, z: cz + 2.05 },
        O = { x: 1.3, y: 1.15, z: 9.7 },
        v = (q) => mez(mez(O[q], N[q], q === 'z' ? 1 - (1 - e) ** 2.2 : e), A[q], k),
        g = [0.95 + Math.sin(T * 0.5) * 0.12 * m, 0.3 + my * 0.5 + Math.sin(T * 0.37) * 0.14 * m, 2.35 + mx * 0.7];
      return {
        x: v('x') + Math.sin(e * 5) * (1 - e) * 0.9,
        y: v('y'),
        z: v('z'),
        w: mez(mez(0.16, c.w, e), A.w * 0.7, k),
        g: g.map((q, i) => mez(q - (1 - e) * [2, 5, 1.5][i], A.g[i], k)),
        posada: 0,
        cae: 1,
      };
    }
    function laFlor(s, T, cx, cy, cz, llegada) {
      if (s < 2.15) return flota(META[0], s, T, cx, cy, cz, llegada);
      // posición, tamaño y giro de la flor guía
      let i = VUELO.findIndex((v) => s < v[1]);
      if (i < 0) return { ...META[3], posada: 1 };
      const [a, b, aire] = VUELO[i],
        A = META[i],
        Z = META[i + 1],
        u = lim((s - a) / (b - a));
      if (i === 0 ? false : u <= 0) return { ...A, posada: 1 };
      const sale = tramo(u, 0, i === 2 ? 0.1 : 0.17),
        ll = tramo(u, i === 2 ? 0.88 : 0.78, 1),
        oc = Math.sin(u * (i === 2 ? 22 : 13)) * (1 - ll) * sale,
        dc = i === 2 ? 2.3 : 2.05,
        an = vertical ? 0.42 : 1;
      const libre = { x: cx + oc * 0.34 * an + (i === 1 ? 0.25 * an : 0), y: cy + 0.02 + Math.cos(u * 17) * 0.1, z: cz + dc },
        p = (k) => mez(mez(A[k], libre[k], sale), Z[k], ll),
        tiem = QUIETO ? 0 : Math.sin(T * 17) * 0.07 * tramo(s, 2.45, 2.95) * (1 - lim(u * 20)) * (i === 0),
        vu = [2, 3, 1][i] * 6.2832,
        e = u * 0.7 + ese(u) * 0.3;
      return {
        x: p('x'),
        y: p('y'),
        z: p('z'),
        w: mez(mez(A.w * (i === 0 ? mez(0.7, 1, tramo(s, 2.2, 3.1)) : 1), aire, sale), Z.w, ll),
        g: A.g.map(
          (q, k) =>
            mez(q, Z.g[k] + (k === 1 ? vu : k === 2 && i !== 1 ? 6.2832 : 0), e) +
            tiem +
            (k === 0 ? oc * 0.5 : 0) +
            (QUIETO ? 0 : Math.sin(T * 1.1 + k) * 0.1 * sale * (1 - ll)),
        ),
        posada: ll,
        cae: 1 - ll,
      };
    }
    let ultG = '';
    let CUE = [0, 0, 0];
    function pintar(s, T, entrada, llegada = 1) {
      const dz = (vertical ? tramo(s, 4.4, 5.4) * 2.3 * (1 - tramo(s, 9.2, 10.2)) : 0) + (alto5 ? tramo(s, 12.2, 13.2) * 1.6 : 0),
        cz = CAM.z(s) - dz,
        cy = CAM.y(s) + my * 0.07;
      let cx = CAM.x(s) + mx * 0.12 - lim((1.25 - asp) / 0.45) * 0.52 * tramo(s, 1.2, 2.3) * (1 - tramo(s, 3, 3.6));
      if (alto5) cx -= tramo(s, 14.3, 15.6) * 0.9;
      const foco = mez(1.9, CAM.foco(s) + dz * (Math.abs(CAM.foco(s) - 2.1) < 0.5 ? 0 : 1), entrada),
        osc1 = tramo(s, 1.9, 2.6) * 0.8 * (1 - tramo(s, 3.3, 3.8));
      const f = laFlor(s, T, cx, cy, cz, llegada),
        noche = tramo(s, 11.6, 12.6),
        tarde = tramo(s, 9.4, 10.4) * (1 - noche),
        M = FLOR.LUZ,
        luz = {};
      for (const k in M.dia) luz[k] = M.dia[k].map((q, i) => mez(mez(q, M.tarde[k][i], tarde), M.noche[k][i], noche));
      const cl = f.g.map((q) => q.toFixed(3)) + tarde.toFixed(2) + noche.toFixed(2);
      if (cl !== ultG) {
        ultG = cl;
        FLOR.pintar(guia, FLOR.giro(...f.g), { luz, esc: 1.02, abre: 1 });
      }
      verVideo(s);
      gl.useProgram(PL.p);
      gl.bindVertexArray(cuad);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, W, H);
      gl.uniform2f(U.pant, W, H);
      gl.uniform1f(U.T, T);
      const F = [
          [0.8, 0.73, 0.9],
          [0.36, 0.22, 0.62],
          [0.5, 0.52, 0.42],
          [0.4, 0.22, 0.6],
          [0.86, 0.5, 0.42],
          [0.07, 0.05, 0.18],
        ],
        fi = [0, tramo(s, 3.1, 3.9), tramo(s, 6.2, 6.9), tramo(s, 9, 9.6), tramo(s, 10, 10.4), tramo(s, 12, 12.7)];
      let col = F[0];
      for (let i = 1; i < 6; i++) col = col.map((q, k) => mez(q, F[i][k], fi[i]));
      gl.clearColor(...col, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const radio = (d) => Math.min(H * 0.034, H * 0.0125 * Math.abs(1 - foco / d)),
        cola = [];
      solP = [0.12, 0.86];
      for (const c of CAPAS) {
        if (s < c.a || s > c.b) continue;
        const d = c.z - cz;
        if (d < 0.12) continue;
        let q = c,
          o = c.alfa ?? 1,
          r = radio(d);
        if (c.sigue) q = { ...c, x: cx * c.sigue, y: c.y + Math.max(-9, cy * c.sigue) };
        if (c.sigue4) q = { ...c, y: c.y + (cy - Y4) * 0.6 };
        if (c.sol) {
          q = { ...c, y: c.y - tramo(s, 10.4, 12.2) * 4.6 };
          const k = 1 / (0.8 * d);
          solP = [0.5 + ((q.x - cx) * k) / asp, 0.5 + (q.y - cy) * k];
        }
        if (c.esT) {
          r *= 0.22;
          const v = tramo(s, 0.7, 1.9);
          o = 1 - v;
          q = { ...c, y: c.y + v * 1.6 };
          r += v * H * 0.012;
        }
        if (c.esM) {
          const v = tramo(s, 14.3, 15.1);
          o = 1 - v;
          r += v * H * 0.01;
        }
        if (c.esB) q = { ...c, y: c.y - tramo(s, 14.3, 15.5) * 7 };
        if (c.sombraPiso || c.suave) r = H * (c.suave ? 0.006 : 0.012) + r;
        if (c.amanece) {
          q = { ...c, y: c.y - (1 - llegada) * 3.2 };
          o *= 0.9;
          const k = 1 / (0.8 * d);
          solM = [0.5 + ((q.x - cx) * k) / asp, 0.5 + (q.y - cy) * k];
        }
        cola.push([d, () => plano(q, cx, cy, d, r, o * lim((d - 0.12) / 0.45), c.b === 4.3 && d > 2.4 ? osc1 : c.oscurece || 0)]);
      }
      for (const p of PET) {
        const alto = 0.8 * p.d * 1.3,
          y = (((p.y - ((T * p.v) / alto) * 1.6 - (cy * 0.12) / alto) % 1) + 1) % 1;
        cola.push([
          p.d,
          () =>
            plano(
              {
                t: p.t,
                x: cx + (((((p.x + 0.5 - (cx * 0.04) / p.d) % 1) + 1) % 1) - 0.5) * asp * 0.95 * p.d + Math.sin(T * 0.5 + p.g) * 0.05 * p.d,
                y: cy + (y - 0.5) * alto,
                w: p.w,
                h: p.w,
                giro: p.g + T * 0.5 * (p.g % 2 ? 1 : -1),
                luz: mez(1, 0.5, noche),
              },
              cx,
              cy,
              p.d,
              radio(p.d),
              (p.d < 1.1 ? 0.75 : 1) *
                lim((p.d - 0.3) * 3) *
                (1 - ventana(s, 5.2, 5.7, 6.3, 6.6) * 0.75) *
                (1 - ventana(s, 7.7, 8.1, 8.9, 9.2) * 0.75),
            ),
        ]);
      }
      if (s < 2 && !QUIETO)
        for (let i = 0; i < 6; i++) {
          const d = 24 + i * 1.3,
            fr = (T * 0.022 + 0.25 + i * 0.022 + (i % 2) * 0.014) % 1,
            u = fr * 0.62 - 0.06,
            al = 0.55 + 0.45 * Math.sin(T * (6 + (i % 3)) + i * 2);
          cola.push([
            d,
            () =>
              plano(
                {
                  t: 'ave',
                  x: cx + u * asp * 0.8 * d,
                  y: 7.7 + i * 0.3 * (i % 2 ? 1 : -1) + Math.sin(T * 0.4 + i) * 0.3,
                  w: 0.8,
                  h: 0.14 + 0.36 * al,
                },
                cx,
                cy,
                d,
                1,
                llegada * 0.75 * lim(fr * 7) * lim((1 - fr) * 7),
              ),
          ]);
        }
      {
        const fd = f.z - cz,
          P = { t: 'guia', x: f.x, y: f.y, w: f.w * 1.35, h: f.w * 1.35 },
          sm = lim(((f.posada || 0) - 0.4) / 0.6);
        if (sm > 0) {
          cola.push([
            fd + 0.003,
            () =>
              plano(
                { ...P, luz: 0, x: f.x + 0.07 + (1 - sm) * 0.25, y: f.y - 0.09 - (1 - sm) * 0.5 },
                cx,
                cy,
                fd,
                H * 0.009 + (1 - sm) * H * 0.02,
                sm * 0.62,
              ),
          ]);
          cola.push([fd + 0.002, () => plano({ ...P, luz: 0, x: f.x + 0.02, y: f.y - 0.025 }, cx, cy, fd, H * 0.0025, sm * 0.5)]);
        }
        cola.push([fd, () => plano(P, cx, cy, fd, f.posada > 0.9 ? radio(fd) : Math.min(radio(fd), H * 0.0012), 1)]);
        const k = H / (0.8 * fd) / dpr;
        CUE = [W / dpr / 2 + (f.x - cx) * k, H / dpr / 2 - (f.y - cy) * k, f.w * k];
      }
      cola.sort((a, b) => b[0] - a[0]);
      for (const c of cola) c[1]();
      // pasada final: resplandor, rayos, velo, viñeta y grano
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      gl.bindTexture(gl.TEXTURE_2D, fTex);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.useProgram(FI.p);
      const Z = FI.u;
      gl.uniform2f(Z.pant, W, H);
      gl.uniform1f(Z.T, T);
      gl.uniform1f(Z.dpr, dpr);
      gl.uniform1f(Z.brillo, mez(0.38, 0.6, tarde) + noche * 0.7);
      gl.uniform1f(Z.vin, mez(0.26, 0.5, noche));
      const man = 1 - tramo(s, 2.6, 3.4);
      gl.uniform4f(Z.sol, ...(tarde > 0.01 ? solP : solM), tarde > 0.01 ? tarde * 0.95 : man * SOLM * llegada, 0);
      gl.uniform3f(Z.rayo, ...(tarde > 0.01 ? [1, 0.56, 0.26] : [1, 0.62, 0.36]));
      gl.uniform2f(Z.velo, ...velo);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    const escena = $('#escena');
    let velo = [0.2, 1]; // alto (fracción de la pantalla) y fuerza

    /* ---------- Palabras ---------- */
    const v1 = $('#v1'),
      letras = $$('#v1 [data-letra]'),
      LEY = $$('.leyenda').map((n) => {
        const P = [];
        for (const q of n.querySelectorAll('h2,p')) {
          const t = [...q.childNodes].find((k) => k.nodeType === 3 && k.data.trim());
          t.replaceWith(
            ...t.data
              .trim()
              .split(/\s+/)
              .flatMap((w) => {
                const b = document.createElement('span');
                b.textContent = w;
                P.push(b);
                return [b, ' '];
              }),
          );
        }
        return [n, P, ...n.dataset.s.split(',').map(Number)];
      }),
      pista = $('#pista'),
      reloj = $('#reloj'),
      puntos = $$('#paradas button'),
      nav = $('.hora'),
      ahora = $('#ahora');
    let dicho = '',
      actual = -1;
    // en qué parte del riel va la hora: quieta dentro de cada escena, viaja en las transiciones
    const RIEL = curva([0, 0], [2.4, 0], [5.3, 1], [6.6, 1], [7.8, 2], [8.9, 2], [10.6, 3], [11.8, 3], [13.2, 4], [FIN, 4]);
    function hablar(s) {
      const tapa = 1 - lim(((scrollY - toma.offsetTop) / escena.offsetHeight - FIN) / 0.45);
      nav.style.opacity = tapa;
      nav.style.visibility = tapa > 0.01 ? 'visible' : 'hidden';
      const ve = s > 2.15 && s < 3.4;
      v1.style.visibility = ve ? 'visible' : 'hidden';
      if (ve)
        letras.forEach((n, i) => {
          const k = lim((s - 2.2 - i * 0.13) / 0.4),
            o = lim((s - 3.02) / 0.32),
            g = n.firstChild;
          g.style.transform = `translateY(${((1 - k) ** 3 - o * o) * 112}%)`;
          n.style.setProperty('--flor', ese(lim((s - 2.3 - i * 0.06) / 0.36)));
        });
      let hay = 0;
      for (const [n, P, a, b, c, d] of LEY) {
        const o = 1 - tramo(s, c, d),
          k = lim((s - a) / (b + 0.12 - a)) * (P.length + 5);
        const ve = s > a && o > 0.01;
        n.style.visibility = ve ? 'visible' : 'hidden';
        if (!ve) continue;
        n.style.opacity = o;
        n.style.transform = `translateY(${-tramo(s, c, d) * 24}px)`;
        P.forEach((w, i) => (w.style.opacity = ese(lim((k - i) / 5))));
        hay = Math.max(hay, ventana(s, a - 0.2, b, c, d));
      }
      const chica = innerWidth <= 760;
      velo = [mez((chica ? 0.21 : 0.185) - 0.02 * tramo(s, 14.8, 15.6), chica ? 0.62 : 0.48, hay), mez(0.9, 1, hay) * tapa];
      nav.classList.toggle('fin', s > 15.2);
      const h = HORA(s),
        m = Math.round(h * 12) * 5,
        t = `${String((m / 60) | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      if (t !== dicho) reloj.textContent = dicho = t;
      let i = 0;
      [0, 4.7, 7.4, 9.9, 12.7].forEach((p, k) => {
        if (s > p) i = k;
      });
      if (i !== actual) {
        actual = i;
        puntos.forEach((b, k) => b.setAttribute('aria-current', k === i));
        ahora.textContent = PARADAS[i][1];
      }
      self.marcarHora?.(RIEL(s));
    }

    // la invitación vive al lado de la flor y se mueve con ella
    function ubicar(o) {
      const v = o * (1 - tramo(s, 0.08, 0.45));
      pista.style.opacity = v;
      pista.style.visibility = v > 0.01 ? 'visible' : 'hidden';
      if (v > 0.01)
        pista.style.transform = alto5
          ? `translate(${CUE[0]}px, ${CUE[1] + CUE[2] * 0.6}px) translate(-50%, 0)`
          : `translate(${CUE[0] + CUE[2] * 0.5}px, ${CUE[1] + CUE[2] * 0.12}px)`;
    }

    /* ---------- Scroll ---------- */
    let s = -1,
      previo = 0,
      t0 = 0,
      lento = 0,
      n = 0;
    const toma = $('#toma'),
      meta = () => lim((scrollY - toma.offsetTop) / escena.offsetHeight, 0, FIN);
    // Lenis suaviza la rueda y los saltos; en pantallas táctiles queda el impulso del sistema y solo se suaviza la cámara
    const lenis = QUIETO || PRUEBA || !self.Lenis ? null : new Lenis({ lerp: 0.075, wheelMultiplier: 0.85, autoRaf: false }),
      TACTIL = matchMedia('(pointer:coarse)').matches;
    self.lenis = lenis;
    const vaiven = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
    const irA = (y) =>
      lenis
        ? lenis.scrollTo(y, { duration: Math.min(5, 1.2 + (Math.abs(y - scrollY) / innerHeight) * 0.55), easing: vaiven })
        : scrollTo(0, y);
    const aS = curva(...PARADAS.map((p, i) => [i, p[0]])),
      alturaDe = (s) => toma.offsetTop + s * escena.offsetHeight;
    self.escenario = {
      toma() {
        lenis?.scrollTo(scrollY, { immediate: true });
      },
      ver(f) {
        const y = alturaDe(aS(f));
        lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
      },
      irA(i) {
        const y = alturaDe(PARADAS[i][0]);
        lenis ? lenis.scrollTo(y, { duration: 1, easing: (k) => 1 - (1 - k) ** 3 }) : scrollTo(0, y);
      },
    };
    puntos.forEach((b, i) => b.addEventListener('click', () => irA(toma.offsetTop + PARADAS[i][0] * escena.offsetHeight)));
    $$('a[href^="#"]').forEach((a) =>
      a.addEventListener('click', (e) => {
        const d = $(a.getAttribute('href'));
        if (!d) return;
        e.preventDefault();
        if (a.classList.contains('saltar')) {
          lenis ? lenis.scrollTo(d.offsetTop, { immediate: true }) : scrollTo(0, d.offsetTop);
          d.tabIndex = -1;
          d.focus({ preventScroll: true });
        } else irA(d.offsetTop);
      }),
    );
    function cuadro(ms) {
      requestAnimationFrame(cuadro);
      lenis?.raf(ms);
      const dt = Math.min(0.1, (ms - previo) / 1000);
      previo = ms;
      if (scrollY > toma.offsetTop + toma.offsetHeight - 40 && toma.offsetHeight > innerHeight * 3) {
        if (!video.paused) video.pause();
        return;
      }
      const m = meta(),
        antes = s;
      s = QUIETO ? m : mez(s, m, 1 - Math.exp(-dt / (TACTIL ? 0.17 : 0.075)));
      if (Math.abs(s - m) < 0.0004) s = m;
      if (QUIETO && s === antes && ms - t0 > 4000 && !faltan) return;
      viento = mez(viento, 0.8 + 0.45 * Math.sin(ms * 0.00037) + Math.min(1.6, (Math.abs(s - antes) / Math.max(dt, 0.001)) * 0.9), 0.05);
      mx = mez(mx, tx, 0.06);
      my = mez(my, ty, 0.06);
      hablar(s);
      pintar(s, ms / 1000, QUIETO ? 1 : ese(lim((ms - t0 - 300) / 1700)), QUIETO ? 1 : ese(lim((ms - t0 - 900) / 3200)));
      ubicar(QUIETO ? 1 : lim((ms - t0 - 3300) / 700));
      if (!PRUEBA && ms - t0 > 3500 && dt < 0.1) {
        lento = mez(lento, dt, 0.05);
        if (++n > 50 && lento > 0.0215 && escala > 0.5) {
          escala *= 0.84;
          n = 0;
          medir();
        }
      }
    }
    let faltan = true;
    const primero = ['cielo', 'lejos', 'pradera', 'arbol', 'banco', 'piso', 'rama'],
      despues = [
        'masa',
        'racimo-1',
        'racimo-2',
        'racimo-3',
        'libros-fondo',
        'libros-frente',
        'tarde-parque',
        'truco-mesa',
        'truco-manos',
        'tarde-cielo',
        'copa',
        'milonga',
        'bandoneon',
      ];
    Promise.all([...primero.map(cargar), document.fonts.load('800 80px Sansita').catch(() => {})])
      .then(async () => {
        medir();
        armar();
        s = meta();
        let aw = innerWidth;
        addEventListener('resize', () => {
          if (innerWidth === aw && matchMedia('(pointer:coarse)').matches) return;
          aw = innerWidth;
          medir();
          armar();
        });
        if (matchMedia('(hover:hover) and (pointer:fine)').matches && !QUIETO)
          addEventListener(
            'pointermove',
            (e) => {
              tx = e.clientX / innerWidth - 0.5;
              ty = 0.5 - e.clientY / innerHeight;
            },
            { passive: true },
          );
        const resto = (async () => {
          for (let i = 0; i < despues.length; i += 3)
            await Promise.all(despues.slice(i, i + 3).map((q) => cargar(q).catch((e) => console.error(e))));
          faltan = false;
        })();
        escena.classList.add('lista');
        if (PRUEBA) {
          await resto;
          self.__e = {
            ver: (x, T = 5, llega = 1) => {
              s = x;
              hablar(x);
              pintar(x, T, 1, llega);
              ubicar(llega);
              gl.finish();
            },
            video,
            FIN,
          };
          return;
        }
        requestAnimationFrame((ms) => {
          t0 = previo = ms;
          cuadro(ms);
        });
      })
      .catch((e) => {
        console.error(e);
        sinEscena();
      });
  }
}
