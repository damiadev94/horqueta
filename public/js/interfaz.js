/* Interfaz con respuesta física (criterios de apple-design): todo responde al apretar, sigue el dedo 1:1,
   se puede interrumpir en cualquier momento y al soltar continúa con la velocidad que traía. */
{
  const $ = (q) => document.querySelector(q),
    $$ = (q) => [...document.querySelectorAll(q)],
    lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const QUIETO = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // amortiguación 1 = llega sin rebote; respuesta = segundos que tarda en acercarse
  const resorte = (x, pinta, { amort = 1, resp = 0.4 } = {}) => {
    let v = 0,
      meta = x,
      id = 0,
      t0 = 0;
    const w = (2 * Math.PI) / resp;
    const paso = (t) => {
      let dt = Math.min(0.05, (t - t0) / 1000);
      t0 = t;
      for (; dt > 0; dt -= 0.004) {
        const h = Math.min(0.004, dt);
        v += (-w * w * (x - meta) - 2 * amort * w * v) * h;
        x += v * h;
      }
      id = Math.abs(x - meta) < 0.3 && Math.abs(v) < 4 ? ((x = meta), (v = 0), 0) : requestAnimationFrame(paso);
      pinta(x);
    };
    return {
      get x() {
        return x;
      },
      get meta() {
        return meta;
      },
      poner(n) {
        cancelAnimationFrame(id);
        id = 0;
        x = meta = n;
        v = 0;
        pinta(x);
      },
      ir(n, vel) {
        meta = n;
        if (vel !== undefined) v = vel;
        if (QUIETO) return this.poner(n);
        if (!id) {
          t0 = performance.now();
          id = requestAnimationFrame(paso);
        }
      },
    };
  };
  const proyecta = (v, d = 0.99) => ((v / 1000) * d) / (1 - d),
    goma = (o, dim) => (o * dim * 0.55) / (dim + 0.55 * Math.abs(o));
  // arrastre con umbral de 8 px y velocidad medida en los últimos 90 ms
  const arrastre = (n, eje, { empieza, mueve, suelta }) => {
    let p0 = null,
      on = false,
      H = [];
    const P = (e) => (eje === 'x' ? e.clientX : e.clientY);
    n.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      p0 = P(e);
      on = false;
      H = [[e.timeStamp, p0]];
    });
    n.addEventListener('pointermove', (e) => {
      if (p0 === null) return;
      const p = P(e);
      if (!on) {
        if (Math.abs(p - p0) < 8) return;
        on = true;
        p0 = p;
        n.setPointerCapture(e.pointerId);
        empieza(e);
      }
      H.push([e.timeStamp, p]);
      while (H.length > 2 && e.timeStamp - H[0][0] > 90) H.shift();
      mueve(p - p0, e);
    });
    const fin = (e) => {
      if (p0 === null) return;
      p0 = null;
      if (!on) return;
      const a = H[0],
        b = H.at(-1);
      suelta(b[0] > a[0] && e.timeStamp - b[0] < 90 ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0);
      const traga = (c) => {
        c.stopPropagation();
        c.preventDefault();
      };
      addEventListener('click', traga, true);
      setTimeout(() => removeEventListener('click', traga, true), 60);
    };
    n.addEventListener('pointerup', fin);
    n.addEventListener('pointercancel', fin);
  };

  /* ---------- La hora: un riel que se toca o se arrastra ---------- */
  const riel = $('#riel'),
    marca = $('#marca'),
    btn = $$('#paradas button');
  marca.innerHTML = btn.map((b) => `<span>${b.textContent}</span>`).join('');
  let agarrada = false,
    geo = [];
  const medir = () => (geo = btn.map((b) => [b.offsetLeft, b.offsetWidth]));
  const pintar = (f) => {
    if (!geo.length || !geo[0][1]) medir();
    const i = Math.min(btn.length - 2, Math.max(0, Math.floor(f))),
      t = f - i,
      x = geo[i][0] + (geo[i + 1][0] - geo[i][0]) * t,
      w = geo[i][1] + (geo[i + 1][1] - geo[i][1]) * lim(t, 0, 1),
      total = riel.clientWidth;
    marca.style.setProperty('--l', x + 'px');
    marca.style.setProperty('--r', total - x - w + 'px');
    marca.style.setProperty('--c', x + w / 2 + 'px');
  };
  self.marcarHora = (f) => {
    if (!agarrada) pintar(f);
  };
  addEventListener('resize', medir);
  document.fonts.ready.then(medir);
  let f0 = 0,
    f = 0;
  const aIndice = (x) => {
    const c = geo.map((g) => g[0] + g[1] / 2);
    let i = 0;
    while (i < c.length - 2 && x > c[i + 1]) i++;
    return i + (x - c[i]) / (c[i + 1] - c[i]);
  };
  arrastre(riel, 'x', {
    empieza(e) {
      medir();
      agarrada = true;
      riel.classList.add('agarrada');
      f0 = e.clientX - riel.getBoundingClientRect().left;
      self.escenario?.toma();
    },
    mueve(d) {
      const q = aIndice(f0 + d);
      f = q < 0 ? goma(q, 1) * 0.5 : q > 4 ? 4 + goma(q - 4, 1) * 0.5 : q;
      pintar(f);
      self.escenario?.ver(lim(f, 0, 4));
    },
    suelta(v) {
      const px = geo[1][0] - geo[0][0],
        n = Math.round(lim(f + proyecta(v) / px, 0, 4)),
        r = resorte(f * 100, (x) => pintar(x / 100), { resp: 0.35 });
      r.ir(n * 100, (v / px) * 100);
      self.escenario?.irA(n, true);
      riel.classList.remove('agarrada');
      setTimeout(() => (agarrada = false), 1100);
    },
  });

  /* ---------- Tu plan en pantallas chicas: hoja que asoma y se levanta ---------- */
  const hoja = $('#hoja'),
    asa = $('#asa'),
    velo = $('#velo'),
    cuerpo = $('#cuerpo'),
    chico = matchMedia('(max-width:860px)');
  let abierta = false,
    alto = 0,
    y0 = 0,
    visible = false;
  const ASOMA = 84;
  const pos = resorte(
    900,
    (y) => {
      hoja.style.transform = `translateY(${y}px)`;
      const k = lim(1 - y / Math.max(1, alto - ASOMA), 0, 1);
      velo.style.opacity = k * 0.62;
      velo.style.visibility = k > 0.02 ? 'visible' : 'hidden';
    },
    { amort: 0.86, resp: 0.36 },
  );
  const destino = () => (!visible ? alto + 40 : abierta ? 0 : alto - ASOMA);
  const acomodar = (vel) => {
    if (!chico.matches) {
      hoja.style.transform = '';
      velo.style.visibility = 'hidden';
      cuerpo.inert = false;
      return;
    }
    alto = hoja.offsetHeight;
    cuerpo.inert = !abierta;
    asa.setAttribute('aria-expanded', abierta);
    pos.ir(destino(), vel);
  };
  const abrir = (si, vel) => {
    abierta = si;
    self.lenis?.[si && chico.matches ? 'stop' : 'start']();
    acomodar(vel);
  };
  asa.addEventListener('click', () => {
    if (chico.matches) abrir(!abierta);
  });
  velo.addEventListener('click', () => {
    abrir(false);
    asa.focus({ preventScroll: true });
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && abierta) {
      abrir(false);
      asa.focus({ preventScroll: true });
    }
  });
  arrastre(asa, 'y', {
    empieza() {
      alto = hoja.offsetHeight;
      y0 = pos.x;
    },
    mueve(d) {
      if (!chico.matches) return;
      const y = y0 + d,
        tope = alto - ASOMA;
      pos.poner(y < 0 ? goma(y, alto) : y > tope ? tope + goma(y - tope, alto) : y);
    },
    suelta(v) {
      if (!chico.matches) return;
      abrir(pos.x + proyecta(v, 0.994) < (alto - ASOMA) * (abierta ? 0.25 : 0.75), v);
    },
  });
  new IntersectionObserver(
    (l) => {
      visible = l[0].isIntersecting;
      if (!visible) abierta = false;
      acomodar();
    },
    { rootMargin: '0px 0px -30% 0px' },
  ).observe($('#lista'));
  chico.addEventListener('change', () => {
    abrir(false);
  });
  addEventListener('plan', () => acomodar());
  addEventListener('resize', () => acomodar());
  if (chico.matches) {
    alto = hoja.offsetHeight;
    pos.poner(alto + 40);
  }
  acomodar();
}
