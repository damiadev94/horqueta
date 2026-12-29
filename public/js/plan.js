{
  // Agenda: elegir, detectar choques de horario y copiar el plan
  const $ = (q) => document.querySelector(q);
  const hm = (h) => String(h | 0).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0');
  const AGENDA = [
    [7, 8.5, 'Primer mate', 'En el banco verde, con la niebla todavía baja', 'mate y termo'],
    [10, 13.5, 'Feria de libros y cerámica', 'Alrededor del tronco', 'una bolsa de tela'],
    [11.5, 12.5, 'Taller de barro para chicos', 'Mesa larga, lado del sol', 'ropa para ensuciar'],
    [13, 14.5, 'Choripán y mesa larga', 'Pasando el camino de ladrillo', 'algo para compartir'],
    [15, 17, 'Campeonato de truco', 'Mesa redonda de cemento, por parejas', 'un compañero de confianza'],
    [16, 16.75, 'Lectura contra el tronco', 'Cuentos en voz alta, para todas las edades', 'una manta'],
    [17.5, 18.75, 'Partido en la pradera', 'Arranca con los que estén', 'zapatillas'],
    [18, 19.5, 'Ensayo de la murga', 'Al lado del lago', 'ganas de saltar'],
    [20, 21, 'Primera clase de tango', 'Sin experiencia y sin pareja', 'zapatos que deslicen'],
    [21, 24, 'Milonga con trío en vivo', 'Pista de flores, bajo las guirnaldas', 'un abrigo liviano'],
  ];
  let elegidos = new Set([1, 4, 9]);
  try {
    const g = JSON.parse(localStorage.getItem('jacaranda-plan-2'));
    if (Array.isArray(g)) elegidos = new Set(g.filter((i) => AGENDA[i]));
  } catch {}
  $('#lista').innerHTML = AGENDA.map(
    ([a, , t, d], i) =>
      `<li><button type="button" data-i="${i}"><time>${hm(a)}</time><span><strong>${t}</strong><small>${d}</small></span><i aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M2 8.5 6.4 13 14 3.5"/></svg></i></button></li>`,
  ).join('');
  const orden = () => [...elegidos].sort((a, b) => a - b),
    unir = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1));
  function ver(nuevo = -1) {
    document.querySelectorAll('#lista button').forEach((b, i) => b.setAttribute('aria-pressed', elegidos.has(i)));
    const o = orden(),
      ch = [];
    o.forEach((i, k) =>
      o.slice(k + 1).forEach((j) => {
        if (AGENDA[j][0] < AGENDA[i][1]) ch.push([i, j]);
      }),
    );
    $('#mios').innerHTML = o
      .map((i) => `<li${i === nuevo ? ' class="nuevo"' : ''}><time>${hm(AGENDA[i][0])}</time><span>${AGENDA[i][2]}</span></li>`)
      .join('');
    $('#choque').hidden = !ch.length;
    if (ch.length) {
      const [i, j] = ch[0];
      $('#choque').textContent =
        `Se pisan ${AGENDA[i][2].toLowerCase()} y ${AGENDA[j][2].toLowerCase()}. Vas a tener que elegir o repartirse.`;
    }
    $('#llevar').textContent = o.length
      ? `Para llevar: ${unir(o.map((i) => AGENDA[i][4]))}.`
      : 'Todavía no elegiste nada. Tocá una actividad de la lista.';
    $('#copiar').disabled = !o.length;
    $('#cuantas').textContent = o.length ? o.length + (o.length === 1 ? ' actividad' : ' actividades') : 'Vacío';
    dispatchEvent(new Event('plan'));
  }
  const cambiar = (i) => {
    elegidos.has(i) ? elegidos.delete(i) : elegidos.add(i);
    try {
      localStorage.setItem('jacaranda-plan-2', JSON.stringify(orden()));
    } catch {}
    ver(elegidos.has(i) ? i : -1);
  };
  $('#lista').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) cambiar(+b.dataset.i);
  });
  $('#copiar').addEventListener('click', async (e) => {
    const o = orden(),
      t = ['Domingo abajo del jacarandá', ...o.map((i) => `${hm(AGENDA[i][0])} ${AGENDA[i][2]}`), $('#llevar').textContent].join('\n'),
      b = e.currentTarget;
    let ok = true;
    try {
      await navigator.clipboard.writeText(t);
    } catch {
      const a = document.createElement('textarea');
      a.value = t;
      a.style.cssText = 'position:fixed;opacity:0';
      document.body.append(a);
      a.select();
      ok = document.execCommand('copy');
      a.remove();
      b.focus();
    }
    b.textContent = ok ? 'Plan copiado' : 'No se pudo copiar';
    setTimeout(() => (b.textContent = 'Copiar el plan'), 2200);
  });
  ver();
}
