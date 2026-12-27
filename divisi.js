// Divisi: cuando una cuerda se parte en dos notas, cada nota es una línea propia (1 = la de arriba, 2 = la de abajo).
// Lo usan el reproductor (para aislar una línea) y herramientas/cantar.mjs (para cantarlas por separado): las dos
// tienen que repartir igual, por eso está acá una sola vez.
//
// notas: las de UNA voz, [{ id, ms, dur, midi, capa, compas }]  (capa = "pentagrama-capa" del dibujo)
// principal: la capa principal de la voz; las demás capas son la segunda línea
// compasesConSilencio: compases donde la segunda capa tiene silencios escritos (ahí la línea 2 calla, no acompaña a la 1)
// Devuelve Map id → 1 | 2; las notas que no están (todas las demás) las cantan las dos líneas.
export function repartirDivisi(notas, principal, compasesConSilencio = new Set()) {
  const linea = new Map();
  const segunda = notas.filter((n) => n.capa !== principal);
  for (const n of segunda) linea.set(n.id, 2);
  // acordes: dos notas de la misma capa que empiezan juntas
  const porInicio = new Map();
  for (const n of notas) {
    const k = `${n.capa}@${Math.round(n.ms)}`;
    if (!porInicio.has(k)) porInicio.set(k, []);
    porInicio.get(k).push(n);
  }
  for (const grupo of porInicio.values()) {
    if (grupo.length < 2 || grupo[0].capa !== principal) continue;
    const abajo = grupo.reduce((a, b) => (b.midi < a.midi ? b : a));
    for (const n of grupo) linea.set(n.id, n === abajo ? 2 : 1);
  }
  // mientras suena la segunda capa, la principal es solo de la línea 1
  for (const n of notas) {
    if (n.capa !== principal || linea.has(n.id)) continue;
    if (compasesConSilencio.has(n.compas) || segunda.some((s) => s.ms < n.ms + n.dur - 5 && s.ms + s.dur > n.ms + 5)) linea.set(n.id, 1);
  }
  // la misma nota en las dos líneas (unísono escrito dos veces): no es divisi, la 2 no hace falta aparte
  return linea;
}

// Compases con divisi, en palabras: "c. 32-35, 62-66"
export function tramosDivisi(compases) {
  const cs = [...new Set(compases)].sort((a, b) => a - b), tramos = [];
  for (const c of cs) { const u = tramos.at(-1); if (u && c === u[1] + 1) u[1] = c; else tramos.push([c, c]); }
  return tramos.length ? `c. ${tramos.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ')}` : '';
}
