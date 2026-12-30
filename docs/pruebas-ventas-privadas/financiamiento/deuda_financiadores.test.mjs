// Deuda por financiador de todos los canales (30/12/2026): Mercado Público (saldo_deuda) + Ventas privadas (pendiente de
// devolución de vp_fin_aportantes), con desglose. Funciones puras: sin base ni red.
// Uso: node docs/pruebas-ventas-privadas/financiamiento/deuda_financiadores.test.mjs
import { deudaPorFinanciador, desgloseDeuda, movimientosVP, ventasPendientesVP } from "../../../src/lib/deudaFinanciadores.js";
let nOk = 0; const F = [];
const ok = (n, c, d = "") => { if (c) { nOk++; console.log("OK   ", n); } else { F.push(n); console.log("FALLA", n, JSON.stringify(d).slice(0, 400)); } };
const money = (x) => "$" + Math.round(x).toLocaleString("es-CL");

const fins = [
  { id: "byron", nombre: "Byron Vegas", tipo: "externo", saldo_deuda: 15403128 },
  { id: "kevin", nombre: "Kevin Vergara", tipo: "externo", saldo_deuda: 6380663 },
  { id: "francisco", nombre: "Francisco Balboa", tipo: "externo", saldo_deuda: 0 },
  { id: "cuenta", nombre: "Cuenta BFK", tipo: "propio", saldo_deuda: 0 },
  { id: "matias", nombre: "Matías Vegas", tipo: "externo", saldo_deuda: -5000 },
];
const ap = [
  { aportante_tipo: "persona", clave: "kevin", financiador_id: "kevin", nombre: "Kevin Vergara", aportado: 103092, devuelto: 0, pendiente_devolucion: 103092, n_ventas: 1 },
  { aportante_tipo: "persona", clave: "francisco", financiador_id: "francisco", nombre: "Francisco Balboa", aportado: 15690, devuelto: 0, pendiente_devolucion: 15690, n_ventas: 1 },
  { aportante_tipo: "persona", clave: "nombre:pedro soto", financiador_id: null, nombre: "Pedro Soto", aportado: 10000, devuelto: 10000, pendiente_devolucion: 0, n_ventas: 1 },
  { aportante_tipo: "persona", clave: "nombre:ana ruiz", financiador_id: null, nombre: "Ana Ruiz", aportado: 20000, devuelto: 5000, pendiente_devolucion: 15000, n_ventas: 1 },
  { aportante_tipo: "bfk", clave: "bfk", financiador_id: null, nombre: "BFK", aportado: 50000, devuelto: 0, pendiente_devolucion: 0, n_ventas: 2 },
];
const d = deudaPorFinanciador(fins, ap);
const fila = (c) => d.filas.find((f) => f.clave === c);
ok("D1 Francisco (Mercado Público $0) pasa a la lista con deuda por su aporte de Ventas privadas", d.conDeuda.some((f) => f.clave === "francisco") && fila("francisco").total === 15690 && fila("francisco").mp === 0);
ok("D2 Kevin: total = Mercado Público + Ventas privadas", fila("kevin").total === 6380663 + 103092 && fila("kevin").mp === 6380663 && fila("kevin").vp === 103092);
ok("D3 Byron sin Ventas privadas: igual que antes", fila("byron").total === 15403128 && fila("byron").vp === 0);
ok("D4 «Otra persona» con pendiente aparece por su nombre", fila("nombre:ana ruiz")?.total === 15000 && fila("nombre:ana ruiz").catalogo === false);
ok("D5 «Otra persona» ya devuelta queda sin deuda", d.enCero.some((f) => f.clave === "nombre:pedro soto"));
ok("D6 BFK con fondos propios no es deuda y no aparece", !d.filas.some((f) => f.nombre === "BFK"));
ok("D7 saldo a favor de BFK en Mercado Público se conserva", fila("matias").mp === -5000 && d.conDeuda.some((f) => f.clave === "matias"));
ok("D8 Cuenta BFK sin saldo queda sin deuda", d.enCero.some((f) => f.clave === "cuenta"));
ok("D9 totales: Mercado Público, Ventas privadas y total", d.totalMP === 15403128 + 6380663 - 5000 && d.totalVP === 103092 + 15690 + 15000 && d.total === d.totalMP + d.totalVP, d);
ok("D10 desglose legible", desgloseDeuda(fila("kevin"), money) === "Mercado Público $6.380.663 · Ventas privadas $103.092" && desgloseDeuda(fila("francisco"), money) === "Ventas privadas $15.690");
const sinVP = deudaPorFinanciador(fins, []);
ok("D11 sin datos de Ventas privadas (otro usuario o sin migración): idéntico a Mercado Público", sinVP.filas.every((f) => f.total === Math.round(f.mp) && f.vp === 0) && sinVP.conDeuda.length === 3);

const ventas = [{ id: "v1", folio: "OV-2026-0002" }, { id: "v2", folio: "OV-2026-0003" }];
const aportes = [
  { id: "a1", venta_id: "v1", aportante_tipo: "persona", monto: 15690, fecha: "2026-12-30", estado: "vigente", creado_por: "u1" },
  { id: "a2", venta_id: "v2", aportante_tipo: "persona", monto: 8000, fecha: "2026-12-01", estado: "vigente" },
  { id: "a3", venta_id: "v2", aportante_tipo: "persona", monto: 999, fecha: "2026-12-01", estado: "anulado" },
];
const devoluciones = [{ id: "d1", aporte_id: "a2", venta_id: "v2", monto: 8000, fecha: "2026-12-15", estado: "vigente" }, { id: "d2", aporte_id: "a1", venta_id: "v1", monto: 100, fecha: "2026-12-30", estado: "anulada" }];
const m = movimientosVP({ aportes, devoluciones, ventas });
ok("D12 cartola: aportes vigentes (+) y devoluciones vigentes (−) con el folio de la venta; anulados fuera",
  m.length === 3 && m.filter((x) => x.tipo === "compra").reduce((s, x) => s + x.monto, 0) === 23690 && m.find((x) => x.tipo === "pago").monto === -8000 && m.every((x) => x.canal === "vp") && m[0].oc === "OV-2026-0002", m);
ok("D13 la cartola de Ventas privadas suma lo pendiente", m.reduce((s, x) => s + x.monto, 0) === 15690);
const pend = ventasPendientesVP({ aportes, devoluciones, ventas });
ok("D14 ventas con saldo por devolver (para ir a «Registrar devolución»)", pend.length === 1 && pend[0].folio === "OV-2026-0002" && pend[0].pendiente === 15690, pend);
console.log(`RESUMEN deuda_financiadores: ${nOk} OK, ${F.length} FALLAS`); process.exit(F.length ? 1 : 0);
