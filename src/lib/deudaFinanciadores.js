// ═══════════════════════════════════════════════════════════════════════════════════════════════════════
// Deuda por financiador de TODOS los canales (30/12/2026). Funciones puras (sin red).
// Cada parte viene de un solo registro y con su definición de siempre; aquí solo se suman y se muestran con su desglose:
//   · Mercado Público = financiadores.saldo_deuda (lo calcula la base: compras − pagos ± ajustes; abonos por FIFO).
//   · Ventas privadas = vp_fin_aportantes.pendiente_devolucion de la persona (aportes personales vigentes − devoluciones
//     vigentes). BFK con fondos propios no es deuda y no aparece.
// Deuda total de la persona = Mercado Público + Ventas privadas. No cambia ningún saldo, abono, FIFO ni devolución.
// Quien aportó en Ventas privadas sin estar en el catálogo de financiadores («Otra persona») aparece por su nombre.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════
const r0 = (x) => Math.round(Number(x) || 0);

export function deudaPorFinanciador(financiadores = [], aportantesVP = []) {
  const vpPorId = new Map(); const vpPorNombre = new Map();
  for (const a of aportantesVP || []) {
    if (a.aportante_tipo !== "persona") continue;
    const fila = { pendiente: r0(a.pendiente_devolucion), aportado: r0(a.aportado), devuelto: r0(a.devuelto), nVentas: r0(a.n_ventas) };
    if (a.financiador_id) vpPorId.set(a.financiador_id, fila);
    else vpPorNombre.set(a.clave || `nombre:${String(a.nombre || "").trim().toLowerCase()}`, { ...fila, nombre: a.nombre });
  }
  const filas = (financiadores || []).map((f) => {
    const v = vpPorId.get(f.id);
    const mp = r0(f.saldo_deuda), vp = v ? v.pendiente : 0;
    return { clave: f.id, id: f.id, nombre: f.nombre, tipo: f.tipo, catalogo: true, mp, vp, total: mp + vp,
      vpAportado: v?.aportado || 0, vpDevuelto: v?.devuelto || 0, vpVentas: v?.nVentas || 0 };
  });
  // Aportantes de Ventas privadas cuyo financiador_id no está en el catálogo cargado (no debería ocurrir) también se muestran.
  const ids = new Set(filas.map((f) => f.id));
  for (const a of aportantesVP || []) {
    if (a.aportante_tipo !== "persona" || !a.financiador_id || ids.has(a.financiador_id)) continue;
    const v = vpPorId.get(a.financiador_id);
    filas.push({ clave: a.financiador_id, id: a.financiador_id, nombre: a.nombre, tipo: null, catalogo: true, mp: 0, vp: v.pendiente, total: v.pendiente,
      vpAportado: v.aportado, vpDevuelto: v.devuelto, vpVentas: v.nVentas });
  }
  for (const [clave, v] of vpPorNombre) {
    filas.push({ clave, id: null, nombre: v.nombre, tipo: null, catalogo: false, mp: 0, vp: v.pendiente, total: v.pendiente,
      vpAportado: v.aportado, vpDevuelto: v.devuelto, vpVentas: v.nVentas });
  }
  const conDeuda = filas.filter((f) => f.mp !== 0 || f.vp !== 0);
  const enCero = filas.filter((f) => f.mp === 0 && f.vp === 0);
  return { filas, conDeuda, enCero,
    totalMP: conDeuda.reduce((s, f) => s + f.mp, 0), totalVP: conDeuda.reduce((s, f) => s + f.vp, 0), total: conDeuda.reduce((s, f) => s + f.total, 0) };
}

// Desglose legible: «Mercado Público $X · Ventas privadas $Y» (solo los canales con monto; con un solo canal, igual se nombra).
export function desgloseDeuda(f, money) {
  const partes = [];
  if (f.mp !== 0) partes.push(`Mercado Público ${f.mp < 0 ? "a favor de BFK " : ""}${money(Math.abs(f.mp))}`);
  if (f.vp !== 0) partes.push(`Ventas privadas ${money(f.vp)}`);
  return partes.join(" · ");
}

// Movimientos de Ventas privadas de una persona para su cartola (mismo formato que las filas de Mercado Público):
// aporte vigente = compra financiada (+), devolución vigente = abono (−). Anulados no cuentan (como en las vistas de la base).
export function movimientosVP({ aportes = [], devoluciones = [], ventas = [] } = {}) {
  const folio = new Map((ventas || []).map((v) => [v.id, v.folio]));
  const vig = (x) => x.estado === "vigente";
  const ap = (aportes || []).filter((a) => vig(a) && a.aportante_tipo === "persona");
  const ids = new Set(ap.map((a) => a.id));
  return [
    ...ap.map((a) => ({ tipo: "compra", canal: "vp", fecha: a.fecha, oc: folio.get(a.venta_id) || "Venta privada", ventaId: a.venta_id, monto: r0(a.monto),
      categoria: "Aporte · venta privada", creadoEn: a.creado_en, creadoPor: a.creado_por })),
    ...(devoluciones || []).filter((d) => vig(d) && ids.has(d.aporte_id)).map((d) => ({ tipo: "pago", canal: "vp", fecha: d.fecha, oc: folio.get(d.venta_id) || "Venta privada",
      ventaId: d.venta_id, monto: -r0(d.monto), categoria: "Devolución · venta privada", creadoEn: d.creado_en, creadoPor: d.creado_por })),
  ];
}

// Ventas privadas con saldo pendiente de devolver a la persona (para ir a «Registrar devolución» en la orden de venta).
export function ventasPendientesVP({ aportes = [], devoluciones = [], ventas = [] } = {}) {
  const folio = new Map((ventas || []).map((v) => [v.id, v.folio]));
  const m = new Map();
  for (const a of (aportes || []).filter((x) => x.estado === "vigente" && x.aportante_tipo === "persona")) {
    const dev = (devoluciones || []).filter((d) => d.estado === "vigente" && d.aporte_id === a.id).reduce((s, d) => s + r0(d.monto), 0);
    const p = r0(a.monto) - dev; if (p <= 0) continue;
    const g = m.get(a.venta_id) || { ventaId: a.venta_id, folio: folio.get(a.venta_id) || "Venta privada", pendiente: 0 };
    g.pendiente += p; m.set(a.venta_id, g);
  }
  return [...m.values()].sort((a, b) => String(a.folio).localeCompare(String(b.folio), "es"));
}
