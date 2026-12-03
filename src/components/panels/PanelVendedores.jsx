import { useState, useMemo } from "react";
import { Field, Modal } from "../ui/Basicos";
import { del } from "../../lib/supabase";
import { C, MONO, btnG, btnP, fmt, iMono, iStyle, selStyle } from "../../lib/theme";
import { Ic } from "../ui/Iconos";
import { Seccion, Tarjeta, Badge, Monto, AvisoLinea, BarraAcciones, BotonPrincipal, Enlace } from "../ui/Sistema";
import { evaluarPagoVendedor, pagoParecido } from "../../lib/pagosVendedor";
import { calcularPagoVendedor, textoNoIncluida, mesesConFactura, registroIvaDe, ivaNetoPeriodo, ivaAPagarPeriodo, totalTransferido, extraGestion, comisionProvisoria, estadoComisionMes, motivoProvisoria, ESTADOS_COMISION } from "../../lib/calculos";
import { estaFacturada, filtrarPanel } from "../../lib/ocs";
import { FormIvaMensual } from "../forms/FormIvaMensual";
import { periodosIvaIncompletos } from "../../lib/ivaUnificado";

// Monto con signo explícito (el IVA neto puede ser negativo).
const conSigno=(n)=>(n<0?"−":"")+fmt.money(Math.abs(n));

const estiloRevisar={display:"block",marginTop:4,background:"none",border:"none",padding:0,color:C.info,fontWeight:600,fontSize:12,cursor:"pointer",textDecoration:"underline",minHeight:32};
// Decisión de un administrador sobre una comisión (15/11/2026): motivo y respaldo obligatorios; queda quién y cuándo.
function DecisionComision({ dato, opciones, onConfirmar }) {
  const [abierta,setAbierta]=useState(false); const [motivo,setMotivo]=useState(""); const [respaldo,setRespaldo]=useState(""); const [enviando,setEnviando]=useState(false); const [error,setError]=useState("");
  if(!abierta) return <button data-abrir-decision={dato} onClick={()=>setAbierta(true)} style={estiloRevisar}>Decidir (administrador)…</button>;
  const listo=motivo.trim()&&respaldo.trim()&&!enviando;
  return (
    <div data-decision={dato} style={{marginTop:6,background:C.card,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 10px"}}>
      <label style={{display:"block",fontSize:12,color:C.inkMuted}}>Motivo<input data-decision-motivo value={motivo} onChange={e=>setMotivo(e.target.value)} style={{...iStyle,minHeight:36,marginTop:2}} /></label>
      <label style={{display:"block",fontSize:12,color:C.inkMuted,marginTop:6}}>Respaldo (documento, planilla, correo, conversación…)<input data-decision-respaldo value={respaldo} onChange={e=>setRespaldo(e.target.value)} style={{...iStyle,minHeight:36,marginTop:2}} /></label>
      {error&&<div style={{fontSize:12,color:C.dangerText,marginTop:4}}>{error}</div>}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:6}}>
        {opciones.map(o=><button key={o.v} data-decidir={o.v} disabled={!listo} onClick={async()=>{ setEnviando(true); setError(""); try{ await onConfirmar({resultado:o.v,motivo:motivo.trim(),respaldo:respaldo.trim()}); setAbierta(false); }catch(e){ setError(e.message||String(e)); } finally{ setEnviando(false); } }}
          style={{...estiloRevisar,marginTop:0,opacity:listo?1:0.5}}>{o.l}</button>)}
        <button onClick={()=>setAbierta(false)} style={{...estiloRevisar,marginTop:0,color:C.inkMuted}}>Cancelar</button>
      </div>
    </div>
  );
}
const conSignoMonto=(n)=>(n>0?"+":n<0?"−":"")+fmt.money(Math.abs(n));

export function PanelVendedores({ vendedores, ocs, ivaMensual, gastos=[], pagosVendedor, cierres=null, onGuardarIva, onPagoVendedor, onAnularPago, esAdmin, onVerOCs, onAbrirOC, onIrImpuestos, onRevisarOC, onDecidirComision }) {
  const [anulando,setAnulando]=useState(null); // pago a anular (solo administrador)
  const [detalleMes,setDetalleMes]=useState(null); // "vendedor|anio|mes" con las OCs del cálculo desplegadas (Fase 4C)
  // Fase 4A: OCs sin vendedor no entran en ninguna comisión; se advierte para que no pase inadvertido.
  const sinVendedor=useMemo(()=>filtrarPanel(ocs,"sin_vendedor"),[ocs]);
  const sinVendedorFacturadas=sinVendedor.filter(estaFacturada).length;
  const [pagando,setPagando]=useState(false);
  const [pagoInicial,setPagoInicial]=useState(null); // {vendedorId,mes,anio,monto} cuando se paga desde la tarjeta
  const [abierto,setAbierto]=useState(null); // id del vendedor desplegado
  const hoy=new Date(); const mesActual=hoy.getMonth()+1; const anioActual=hoy.getFullYear();
  const MESES=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

  // La regla de comisión vive en lib/calculos.js (una sola para toda la app).
  // Estado de cada mes (regla única, lib/calculos.js): solo «pendiente» es deuda exigible.
  const datosVendedor=(v)=>mesesConFactura(v.id,ocs,cierres).map(({anio,mes})=>{
    const c=calcularPagoVendedor({vendedorId:v.id,ocs,anio,mes,ivaMensual,pagosVendedor,cierres});
    return {...c,estadoComision:estadoComisionMes(c,hoy),provisoria:comisionProvisoria(c)};
  });
  // Por qué no se puede pagar todavía un mes no exigible (botón deshabilitado).
  const motivoNoPagable=(d)=>d.estadoComision==="en_curso"
    ?`Mes en curso: se paga después del cierre y de registrar el IVA y el F29 de ${d.label}.`
    :`Comisión provisoria (${motivoProvisoria(d)}): se podrá pagar al registrar el IVA y el total del F29 de ${d.label}.`;

  const ivaIncompletos=useMemo(()=>periodosIvaIncompletos({gastos,ivaMensual}),[gastos,ivaMensual]);

  return (
    <div>
      <BarraAcciones>
        <BotonPrincipal onClick={()=>{setPagoInicial(null);setPagando(true);}}>+ Pago a vendedor</BotonPrincipal>
        {/* IVA mensual: vive en Finanzas › Impuestos. Sin problemas es solo un acceso discreto; la franja queda para el aviso real. */}
        {onIrImpuestos&&!ivaIncompletos.length&&<Enlace data-aviso-linea="ir-impuestos" onClick={onIrImpuestos} style={{marginLeft:"auto",fontWeight:500,color:C.inkMuted}}>El IVA y el F29 se registran en <span style={{color:C.tealDark,textDecoration:"underline"}}>Impuestos</span></Enlace>}
      </BarraAcciones>
      {onIrImpuestos&&ivaIncompletos.length>0&&(
        <AvisoLinea tono="warn" icono="⚠" dato="ir-impuestos" onClick={onIrImpuestos} accion="Ir a Impuestos">
          {`IVA incompleto en ${ivaIncompletos.length} mes${ivaIncompletos.length>1?"es":""}: la comisión se calcula sin IVA.`}
        </AvisoLinea>
      )}
      <Seccion id="ven-comisiones" titulo="Comisiones por vendedor">
      {sinVendedor.length>0&&(
        <div data-aviso="ocs-sin-vendedor" style={{display:"flex",alignItems:"center",gap:10,background:C.warnLight,border:`1px solid ${C.warnText}33`,borderRadius:8,padding:"4px 6px 4px 12px",marginBottom:10,minHeight:40}}>
          <span style={{flex:1,minWidth:0,fontSize:13,color:C.warnText,fontWeight:600,lineHeight:1.4}}>
            <Ic n="⚠"/> {sinVendedor.length} OC sin vendedor{sinVendedorFacturadas?` (${sinVendedorFacturadas} con factura emitida)`:""}: no entran en ninguna comisión.
          </span>
          {onVerOCs&&<button onClick={()=>onVerOCs("sin_vendedor")} style={{flexShrink:0,background:"none",border:"none",color:C.warnText,fontWeight:700,fontSize:12,cursor:"pointer",minHeight:36,padding:"0 6px",textDecoration:"underline"}}>Ver OCs</button>}
        </div>
      )}
      {vendedores.map(v=>{
        const datos=datosVendedor(v);
        const ultimoPagado=datos.find(d=>d.estado==="pagado");
        const suma=(e)=>datos.filter(d=>d.estadoComision===e).reduce((s,d)=>s+d.deuda,0);
        const deudaTotal=suma("pendiente");          // «Falta pagarle»: solo comisiones definitivas impagas
        const porLiquidar=suma("por_liquidar"), enCurso=suma("en_curso");
        const meses=datos.filter(d=>(d.pagoCalculado||0)>0||d.pagado>0).length;
        const mesesPend=datos.filter(d=>d.estadoComision==="pendiente").length;
        const estaAbierto=abierto===v.id;
        return (
          <Tarjeta key={v.id} padding="0" style={{overflow:"hidden",marginBottom:8}}>
            <button onClick={()=>setAbierto(estaAbierto?null:v.id)} aria-expanded={estaAbierto}
              style={{width:"100%",background:"none",border:"none",padding:"14px 16px",textAlign:"left",cursor:"pointer",minHeight:64,
                display:"flex",alignItems:"center",gap:10}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:700,fontSize:16,color:C.ink,lineHeight:1.25}}>{v.nombre}</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:6}}>
                  {deudaTotal>0
                    ? <Badge tono="warn">{mesesPend} mes{mesesPend!==1?"es":""} pendiente{mesesPend!==1?"s":""} de pago</Badge>
                    : meses>0
                      ? <Badge tono="ok">✓ Al día{ultimoPagado?` · último pago ${ultimoPagado.label}`:""}</Badge>
                      : <Badge tono="neutro">Sin ventas registradas</Badge>}
                  {porLiquidar>0&&<span data-vendedor-por-liquidar={v.id}><Badge tono="warn">Por liquidar (provisoria) {fmt.money(porLiquidar)}</Badge></span>}
                  {enCurso>0&&<span data-vendedor-en-curso={v.id}><Badge tono="neutro">En curso {fmt.money(enCurso)}</Badge></span>}
                </div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                {deudaTotal>0&&<span data-vendedor-exigible={v.id}><div style={{fontSize:12,color:C.inkMuted,marginBottom:2}}>Falta pagarle</div><Monto tam="md" tono="warn">{fmt.money(deudaTotal)}</Monto></span>}
              </div>
              <Ic n={estaAbierto?"chevD":"chevR"}/>
            </button>

            {datos.some(d=>d.deuda>0)&&(()=>{
              // Mes más antiguo pendiente de pago; si no hay ninguno exigible, el más antiguo por liquidar o en curso (botón deshabilitado).
              const pend=datos.filter(d=>d.estadoComision==="pendiente"), resto=datos.filter(d=>d.deuda>0&&d.estadoComision!=="pendiente");
              const d=(pend.length?pend:resto)[(pend.length?pend:resto).length-1]; const pagable=d.estadoComision==="pendiente";
              return (
                <div style={{padding:"0 14px 12px"}}>
                  <button data-pagar-vendedor={v.id} disabled={!pagable} onClick={pagable?()=>{setPagoInicial({vendedorId:v.id,mes:d.mes,anio:d.anio,monto:Math.round(d.deuda)});setPagando(true);}:undefined}
                    style={{...btnP(pagable?C.tealDark:C.inkFaint),minHeight:44,fontSize:14,cursor:pagable?"pointer":"not-allowed",opacity:pagable?1:0.75}}>Pagar {d.label} · {fmt.money(d.deuda)}{pagable?"":` · ${d.estadoComision==="en_curso"?"en curso":"por liquidar"}`}</button>
                  {!pagable&&<div data-motivo-no-pagable={v.id} style={{fontSize:12,color:C.inkMuted,marginTop:4,lineHeight:1.4}}>{motivoNoPagable(d)}</div>}
                </div>
              );
            })()}

            {estaAbierto&&meses>0&&(
              <div style={{padding:"0 14px 14px"}}>
                <div style={{fontSize:12,fontWeight:700,color:C.inkMuted,textTransform:"uppercase",marginBottom:2,paddingTop:6,borderTop:`1px solid ${C.border}`}}>Comisión mes a mes · {meses} mes{meses>1?"es":""} con ventas</div>
                <div style={{fontSize:12,color:C.inkFaint,marginBottom:6}}>Solo se listan los meses con al menos una venta facturada — el resto no tuvo actividad.</div>
                {datos.map(d=>(
                  <div key={d.label} style={{padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:3}}>
                      <span style={{fontSize:13,fontWeight:600,color:C.ink}}>{d.label}</span>
                      <span style={{display:"flex",gap:4,flexWrap:"wrap",justifyContent:"flex-end"}}>
                        {/* Cierre financiero: sin IVA o sin total del F29 el cálculo no es definitivo (misma regla que el Panel) */}
                        {d.provisoria&&d.estadoComision!=="en_curso"&&<span data-comision-provisoria><Badge tono="warn">Provisoria · {motivoProvisoria(d)}</Badge></span>}
                        <span data-estado-comision={d.estadoComision}><Badge tono={d.estadoComision==="pagada"?"ok":d.estadoComision==="pendiente"?"warn":"neutro"}>{d.estadoComision==="pagada"?"✓ ":""}{ESTADOS_COMISION[d.estadoComision]}</Badge></span>
                      </span>
                    </div>
                    <div style={{fontSize:12,color:C.inkFaint,marginBottom:5,lineHeight:1.7}}>
                      {d.esVerificado ? (
                        <>Comisión del mes: <b style={{color:C.ink}}>{fmt.money(d.pagoCalculado)}</b> <span style={{color:C.okText}}>✓ verificado contra planilla histórica / cartola real</span></>
                      ) : (
                        <>
                          <div>Utilidad del mes: <b style={{color:C.ink}}>+{fmt.money(d.sumaUtilidad)}</b> <span style={{color:C.inkFaint}}>(de {fmt.money(d.sumaFacts)} facturados)</span></div>
                          {d.reglaTotalF29
                            ? <div data-descuento-tributario="total-f29">
                                <div>IVA a pagar F29 (IVA neto {d.ivaNetoF29<0?"−":""}{fmt.money(Math.abs(d.ivaNetoF29))} − remanente anterior reajustado {fmt.money(d.remanenteF29)}): <b style={{color:d.impIva>0?C.dangerText:C.ink}}>{d.impIva>0?"−":""}{fmt.money(d.impIva)}</b></div>
                                <div>PPM y otras retenciones del F29: <b style={{color:d.retenciones>0?C.dangerText:C.ink}}>{d.retenciones>0?"−":""}{fmt.money(d.retenciones)}</b></div>
                                <div data-descuento-tributario-total={d.descuentoF29}>Descuento tributario total: <b style={{color:C.dangerText}}>{fmt.money(d.descuentoF29)}</b> <span style={{color:C.inkFaint}}>(Total a pagar F29; se descuenta una sola vez, antes de dividir)</span></div>
                              </div>
                            : d.sinIva
                            ? <div style={{color:C.inkFaint}}>Sin descuento de IVA (regla especial de ese mes)</div>
                            : d.ivaRegistrado
                              ? <div>IVA neto del período (débito {fmt.money(d.ivaVentas)} − crédito {fmt.money(d.ivaCompras)}): <b style={{color:d.impIva>0?C.dangerText:C.okText}}>{d.impIva>0?"−":d.impIva<0?"+":""}{fmt.money(Math.abs(d.impIva))}</b>{d.impIva<0&&<span style={{color:C.inkFaint}}> (crédito mayor que débito: suma)</span>}</div>
                              : <div style={{color:C.warnText}}><Ic n="⚠"/> IVA de este mes sin registrar todavía — se está calculando sin IVA neto; cambiará cuando lo cargues{" "}{onIrImpuestos&&<button data-ir-iva-periodo={`${d.anio}-${d.mes}`} onClick={()=>onIrImpuestos({anio:d.anio,mes:d.mes})} style={{background:"none",border:"none",color:C.info,fontSize:13,fontWeight:600,cursor:"pointer",textDecoration:"underline",padding:0}}>Registrar IVA de {fmt.monthYear(d.mes,d.anio)}</button>}</div>
                          }
                          {!d.reglaTotalF29&&!d.sinIva&&d.retenciones>0&&<div>Retenciones del F29 (PPM y otras): <b style={{color:C.dangerText}}>−{fmt.money(d.retenciones)}</b> <span style={{color:C.inkFaint}}>· descuento tributario total (IVA neto + retenciones) {d.descuentoF29<0?"−":""}{fmt.money(Math.abs(d.descuentoF29))}</span></div>}
                          {d.periodo&&!d.detalle.some(l=>!l.ventaPropia) ? (
                            <div data-comision-periodo="solo_ventas_propias" style={{color:C.inkFaint}}>Sin ventas ordinarias en el período: no participa de la comisión ordinaria (solo ventas propias)</div>
                          ) : d.periodo&&d.periodo.vendedores>1 ? (
                            // Regla común del período (Etapa 4): el descuento tributario se aplica UNA vez y la comisión
                            // ordinaria total se reparte según la utilidad ordinaria positiva de cada vendedor.
                            <div data-comision-periodo={d.periodo.metodo}>
                              <div>Utilidad ordinaria del período ({d.periodo.vendedores} vendedores): <b style={{color:C.ink}}>{conSigno(d.periodo.utilidadTotal)}</b></div>
                              <div>Comisión ordinaria del período = mitad de (utilidad del período − {d.reglaTotalF29?"descuento tributario total":`IVA neto${d.retenciones>0?" − retenciones":""}`}, una sola vez): <b style={{color:C.ink}}>{fmt.money(d.periodo.total)}</b>{d.periodo.total===0&&<span style={{color:C.inkFaint}}> (no positiva: cuenta como $0)</span>}</div>
                              <div>Su parte: <b style={{color:C.ink}}>{fmt.money(d.comisionOrdinaria)}</b>{" "}
                                <span style={{color:C.inkFaint}}>{d.periodo.metodo==="partes_iguales"?`(partes iguales entre ${d.periodo.vendedores}: ningún vendedor tuvo utilidad positiva)`
                                  :d.periodo.peso>0?`(su utilidad ${fmt.money(d.periodo.peso)} de ${fmt.money(d.periodo.pesoTotal)} con utilidad positiva = ${(d.periodo.peso*100/d.periodo.pesoTotal).toLocaleString("es-CL",{maximumFractionDigits:2})}%)`
                                  :d.sumaUtilidad!==0||d.detalle.some(l=>!l.ventaPropia)?"(su utilidad ordinaria no es positiva: su parte es $0)":"(sin ventas ordinarias en el período: solo ventas propias)"}</span></div>
                            </div>
                          ) : (
                            <div>Mitad de (utilidad − {d.reglaTotalF29?"descuento tributario total":`IVA neto${d.retenciones>0?" − retenciones":""}`}): <b style={{color:C.ink}}>{conSigno(Math.round((d.sumaUtilidad-(d.sinIva?0:d.descuentoF29))/2))}</b>{(d.sumaUtilidad-(d.sinIva?0:d.descuentoF29))<0&&<span style={{color:C.inkFaint}}> (negativo: cuenta como $0)</span>}</div>
                          )}
                          {d.pagoVentasPropias>0&&<div>+ Ventas propias (100% de esa utilidad, sin repartir): <b style={{color:C.ink}}>+{fmt.money(d.pagoVentasPropias)}</b></div>}
                          <div style={{fontWeight:700,color:C.ink,marginTop:2}}>= Comisión del mes: {fmt.money(d.pagoCalculado)}</div>
                        </>
                      )}
                    </div>
                    {/* Fase 4C: las OCs que forman el cálculo del mes (cada una entra solo por su factura vigente) */}
                    {(()=>{ const k=`${v.id}|${d.anio}|${d.mes}`; const ab=detalleMes===k; return (<>
                      <button data-ver-ocs-comision={k} onClick={()=>setDetalleMes(ab?null:k)}
                        style={{background:"none",border:"none",color:C.info,fontWeight:600,fontSize:13,cursor:"pointer",padding:"4px 0",minHeight:36}}>
                        {ab?"▾":"▸"} {d.detalle.length} OC{d.detalle.length!==1?"s":""} en este cálculo
                      </button>
                      {ab&&(
                        <div data-ocs-comision={k} style={{background:C.paper,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 8px",marginBottom:6}}>
                          {d.detalle.map(l=>(
                            <div key={l.ocId} style={{padding:"5px 0",borderBottom:`1px dashed ${C.border}`,fontSize:12,lineHeight:1.5}}>
                              <div style={{display:"flex",justifyContent:"space-between",gap:8}}>
                                <button onClick={()=>onAbrirOC&&onAbrirOC(l.ocId)} style={{background:"none",border:"none",padding:0,cursor:onAbrirOC?"pointer":"default",fontFamily:MONO,fontWeight:600,color:C.ink,textDecoration:onAbrirOC?"underline dotted":"none"}}>{l.numero_oc}</button>
                                <span style={{fontFamily:MONO,fontWeight:600,color:l.utilidad>=0?C.okText:C.dangerText}}>{l.utilidad>=0?"+":"−"}{fmt.money(Math.abs(l.utilidad))}</span>
                              </div>
                              <div style={{color:C.inkMuted}}>
                                Factura vigente N° {l.factura} · {l.fechaFactura?fmt.date(String(l.fechaFactura).slice(0,10)):"—"} · {fmt.money(l.montoFacturas)}
                              </div>
                              {l.motivoPeriodo&&<div data-oc-periodo-abierto={l.ocId} style={{color:C.info,fontWeight:600}}>{l.motivoPeriodo}</div>}
                              {l.refacturada&&<div data-oc-refacturada={l.ocId} style={{color:C.info,fontWeight:600}}>Refacturada en {fmt.monthYear(l.facturaVigenteMes.mes,l.facturaVigenteMes.anio)}: la cobranza sigue a la nueva factura; la comisión se mantiene en esta liquidación</div>}
                              {l.porRevisar&&<div data-oc-por-revisar={l.ocId} style={{color:C.warnText,fontWeight:600}}><Ic n="⚠"/> Por revisar: {l.motivoRevision}</div>}
                              {l.ajusteUtilidad?<div data-oc-ajuste={l.ocId} style={{color:C.warnText}}>Utilidad liquidada {fmt.money(l.utilidad)} · actual {fmt.money(l.utilidadActual)} · diferencia {l.ajusteUtilidad>0?"+":"−"}{fmt.money(Math.abs(l.ajusteUtilidad))} (ajuste aparte, por revisar)</div>:null}
                              <div style={{color:C.inkFaint}}>
                                Venta {fmt.money(l.venta)} − costo {fmt.money(l.costo)}{l.postventa?<span data-oc-postventa={l.ocId}> − postventa {fmt.money(l.postventa)}</span>:null} = utilidad {fmt.money(l.utilidad)}
                                {l.ventaPropia&&<> · <b style={{color:C.ink}}>venta propia</b>: 100% de la utilidad menos el IVA de su factura = {fmt.money(l.pagoVentaPropia)}</>}
                              </div>
                            </div>
                          ))}
                          <div style={{fontSize:12,color:C.inkMuted,paddingTop:5}}>
                            Utilidad (sin ventas propias): <b style={{color:C.ink}}>{fmt.money(d.sumaUtilidad)}</b>
                            {d.pagoVentasPropias>0&&<> · Ventas propias: <b style={{color:C.ink}}>{fmt.money(d.pagoVentasPropias)}</b></>}
                          </div>
                        </div>
                      )}
                    </>); })()}
                    {/* 15/11/2026: liquidación cerrada (su comisión reconocida no cambia) y ajustes por revisar */}
                    {d.cerrada&&(
                      <div data-liquidacion-cerrada={d.cerrada.origen} style={{background:C.relleno,borderRadius:8,padding:"7px 10px",margin:"4px 0",fontSize:12,color:C.inkMuted,lineHeight:1.45}}>
                        <b style={{color:C.ink}}>🔒 Liquidación cerrada</b> · {d.cerrada.origenTexto}{d.cerrada.cerradaEn?` · ${fmt.date(String(d.cerrada.cerradaEn).slice(0,10))}`:""}: comisión reconocida <b style={{color:C.ink}}>{fmt.money(d.cerrada.comisionReconocida)}</b>. Los cambios posteriores en sus OC no la recalculan: se muestran como ajustes por revisar.
                        {d.cerrada.f29Cambio&&<div data-f29-cambio style={{marginTop:3}}>El descuento F29 registrado hoy ({conSigno(d.cerrada.f29Cambio.actual)}) es distinto al aplicado al cerrar ({conSigno(d.cerrada.f29Cambio.registrado)}): esta liquidación conserva el aplicado.</div>}
                      </div>
                    )}
                    {(d.ajustesAprobados||[]).map(a=>(
                      <div key={a.id} data-ajuste-aprobado={a.ocId} style={{fontSize:12,color:C.ink,margin:"3px 0",lineHeight:1.45}}>
                        Ajuste aprobado · OC {a.numero_oc}: utilidad {fmt.money(a.utilidadAnterior)} → {fmt.money(a.utilidadNueva)} · comisión <b>{conSignoMonto(a.monto)}</b>{a.decididoEn?` (${fmt.date(String(a.decididoEn).slice(0,10))})`:""} · {a.motivo}
                      </div>
                    ))}
                    {(d.ajustesPorRevisar||[]).map(a=>(
                      <div key={a.ocId} data-ajuste-por-revisar={a.ocId} style={{background:C.warnLight,borderRadius:8,padding:"7px 10px",margin:"4px 0",fontSize:12,color:C.warnText,lineHeight:1.45}}>
                        <b><Ic n="⚠"/> Ajuste por revisar · OC {a.numero_oc}</b> · {v.nombre} · {d.label}: {a.motivo}. Utilidad anterior {fmt.money(a.utilidadAnterior)} → nueva {fmt.money(a.utilidadNueva)} (diferencia {conSignoMonto(a.diferencia)}); efecto propuesto en la comisión <b>{conSignoMonto(a.efecto)}</b>. No cambia la comisión, los pagos ni el saldo hasta que un administrador lo apruebe.
                        {esAdmin&&onDecidirComision&&<DecisionComision dato={a.ocId} opciones={[{v:"aprobado",l:`Aprobar (${conSignoMonto(a.efecto)} en ${d.label})`},{v:"rechazado",l:"Rechazar (sin cambio)"}]}
                          onConfirmar={(x)=>onDecidirComision({tipo:"ajuste_utilidad",liquidacion_id:d.cerrada.id,oc_id:a.ocId,numero_oc:a.numero_oc,utilidad_anterior:a.utilidadAnterior,utilidad_nueva:a.utilidadNueva,monto:a.efecto,...x})} />}
                      </div>
                    ))}
                    {/* 13/11/2026: comisión ligada a la OC y a su liquidación original */}
                    {(d.porRevisar||[]).map(r=>(
                      <div key={r.ocId} data-por-revisar={r.ocId} style={{background:C.warnLight,borderRadius:8,padding:"7px 10px",margin:"4px 0",fontSize:12,color:C.warnText,lineHeight:1.45}}>
                        <b><Ic n="⚠"/> Por revisar · OC {r.numero_oc}</b> (utilidad {fmt.money(r.utilidad)}): {r.motivo}. {r.incluida?"Se conserva en esta liquidación ya pagada; no se vuelve a incluir en otro pago.":"No se incluye en esta comisión ni en ningún pago hasta revisarla."}
                        {esAdmin&&onDecidirComision&&!r.incluida&&/^Vendedor asignado/.test(r.motivo||"")&&<DecisionComision dato={r.ocId} opciones={[{v:"reconocer",l:"Corresponde reconocer la obligación"},{v:"no_corresponde",l:"No corresponde comisión"}]}
                          onConfirmar={(x)=>onDecidirComision({tipo:"oc_por_revisar",oc_id:r.ocId,numero_oc:r.numero_oc,...x})} />}
                        {esAdmin&&onRevisarOC&&!/^Vendedor asignado/.test(r.motivo||"")&&(r.incluida
                          ?<button data-marcar-revisada={r.ocId} onClick={()=>onRevisarOC({ocId:r.ocId,numero_oc:r.numero_oc,resultado:"conservar",mes:d.mes,anio:d.anio})} style={estiloRevisar}>Marcar revisada (se mantiene en esta liquidación)</button>
                          :<div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:4}}>
                            <button data-revisada-pagada={r.ocId} onClick={()=>onRevisarOC({ocId:r.ocId,numero_oc:r.numero_oc,resultado:"pagada",mes:d.mes,anio:d.anio})} style={estiloRevisar}>Revisada: ya estaba pagada</button>
                            <button data-revisada-pendiente={r.ocId} onClick={()=>onRevisarOC({ocId:r.ocId,numero_oc:r.numero_oc,resultado:"pendiente",mes:d.mes,anio:d.anio})} style={estiloRevisar}>Revisada: no estaba pagada (incluir aquí)</button>
                          </div>)}
                      </div>
                    ))}
                    {d.ajusteUtilidadTotal?(
                      <div data-ajuste-utilidad={d.ajusteUtilidadTotal} style={{background:C.relleno,borderRadius:8,padding:"7px 10px",margin:"4px 0",fontSize:12,color:C.inkMuted,lineHeight:1.45}}>
                        <b style={{color:C.ink}}>Ajuste por revisar (aparte de la comisión):</b> la utilidad de {d.ajustesUtilidad.length} OC cambió después de liquidarla · diferencia de utilidad {d.ajusteUtilidadTotal>0?"+":"−"}{fmt.money(Math.abs(d.ajusteUtilidadTotal))} ({d.ajustesUtilidad.map(a=>`${a.numero_oc}: ${fmt.money(a.utilidadLiquidada)} → ${fmt.money(a.utilidadActual)}`).join("; ")}). No cambia el saldo ni se paga automáticamente.
                      </div>
                    ):null}
                    {(d.liquidadasAqui||[]).length>0&&(
                      <div data-liquidadas-aqui style={{fontSize:12,color:C.inkMuted,margin:"4px 0",lineHeight:1.45}}>
                        Pagadas en esta liquidación y refacturadas después (conservan este pago; no generan nueva comisión): {d.liquidadasAqui.map(x=>`${x.numero_oc}${x.facturaVigenteMes?` (factura vigente ${fmt.monthYear(x.facturaVigenteMes.mes,x.facturaVigenteMes.anio)})`:""}`).join(", ")}
                      </div>
                    )}
                    {(d.refacturadasFuera||[]).length>0&&(
                      <div data-refacturadas-fuera style={{fontSize:12,color:C.inkFaint,margin:"4px 0",lineHeight:1.45}}>
                        No incluidas en este mes (refacturadas: la cobranza sigue a la factura de este mes, pero su comisión no se repite): {d.refacturadasFuera.map(textoNoIncluida).join(" · ")}
                      </div>
                    )}
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
                      <span style={{fontSize:12,color:C.inkMuted}}>Comisión pagada: {fmt.money(d.pagado)}</span>
                      {d.deuda>0&&(d.estadoComision==="pendiente"
                        ?<span style={{fontSize:12,fontWeight:600,color:C.dangerText}}>Falta pagarle: {fmt.money(d.deuda)}</span>
                        :<span style={{fontSize:12,fontWeight:600,color:C.warnText}}>{d.estadoComision==="en_curso"?"En curso (acumulado)":"Por liquidar"}: {fmt.money(d.deuda)}</span>)}
                    </div>
                    {d.extraGestion>0&&<div data-extra-gestion style={{fontSize:12,color:C.inkMuted}}>Extra por gestión (aparte de la comisión): <b style={{color:C.ink}}>{fmt.money(d.extraGestion)}</b> · total transferido {fmt.money(d.transferido)}</div>}
                    {d.porRegularizar>0&&d.pagos.some(p=>p.monto_transferido!=null)&&(
                      <div data-por-regularizar style={{fontSize:12,color:C.warnText,marginTop:3,lineHeight:1.4}}>
                        <Ic n="⚠"/> Saldo por regularizar: se pagaron {fmt.money(d.porRegularizar)} de comisión por sobre la comisión actual (cambió después del pago, p. ej. al registrar el IVA). Los pagos no se reclasifican solos.
                      </div>
                    )}
                    {d.pagos.length>0&&(
                      <div data-pagos-mes style={{marginTop:4}}>
                        {d.pagos.map(p=>(
                          <div key={p.id} data-pago={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,fontSize:12,color:C.inkFaint,padding:"3px 0"}}>
                            <span style={{minWidth:0}}>
                              {p.fecha?fmt.date(String(p.fecha).slice(0,10)):"—"} · transferido {fmt.money(totalTransferido(p))}
                              {p.monto_transferido!=null&&<> (comisión {fmt.money(Number(p.monto_pagado)||0)}{extraGestion(p)>0?` + gestión ${fmt.money(extraGestion(p))}`:""})</>}
                              {p.referencia_bancaria?` · ref. ${p.referencia_bancaria}`:""}
                            </span>
                            {esAdmin&&onAnularPago&&<button data-anular-pago={p.id} onClick={()=>setAnulando(p)} style={{flexShrink:0,background:"none",border:"none",color:C.dangerText,fontWeight:600,fontSize:12,cursor:"pointer",minHeight:32}}>Anular</button>}
                          </div>
                        ))}
                      </div>
                    )}
                    {d.deuda>0&&(d.estadoComision==="pendiente"
                      ?<button data-pagar-mes={`${v.id}|${d.anio}|${d.mes}`} onClick={()=>{setPagoInicial({vendedorId:v.id,mes:d.mes,anio:d.anio,monto:Math.round(d.deuda)});setPagando(true);}}
                        style={{...btnG,minHeight:40,fontSize:13,marginTop:6,padding:"6px 12px"}}>Pagar este mes · {fmt.money(d.deuda)}</button>
                      :<div>
                        <button data-pagar-mes={`${v.id}|${d.anio}|${d.mes}`} disabled style={{...btnG,minHeight:40,fontSize:13,marginTop:6,padding:"6px 12px",cursor:"not-allowed",opacity:0.6}}>Pagar este mes · {d.estadoComision==="en_curso"?"en curso":"por liquidar"}</button>
                        <div style={{fontSize:12,color:C.inkMuted,marginTop:3,lineHeight:1.4}}>{motivoNoPagable(d)}</div>
                      </div>)}
                    {!d.esVerificado&&d.pagado>d.pagoCalculado+1000&&!d.pagos.some(p=>p.monto_transferido!=null)&&(
                      <div style={{fontSize:12,color:C.warnText,marginTop:3,lineHeight:1.4}}>
                        <Ic n="⚠"/> Se pagó {fmt.money(d.pagado-d.pagoCalculado)} más de lo que calcula la fórmula automática — probablemente venta propia o extra no marcado en el sistema. Revisa la nota del pago para el detalle.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Tarjeta>
        );
      })}
      </Seccion>


      {pagando&&(
        <Modal title="Pago a vendedor" onClose={()=>{setPagando(false);setPagoInicial(null);}}>
          <FormPagoVendedorSimple vendedores={vendedores} ocs={ocs} ivaMensual={ivaMensual} pagosVendedor={pagosVendedor} cierres={cierres} inicial={pagoInicial} onSave={async(d)=>{await onPagoVendedor(d);setPagando(false);setPagoInicial(null);}} />
        </Modal>
      )}
      {anulando&&(
        <Modal title="Anular pago a vendedor" onClose={()=>setAnulando(null)}>
          <FormAnularPago pago={anulando} vendedor={vendedores.find(v=>v.id===anulando.vendedor_id)} onAnular={async(motivo)=>{await onAnularPago(anulando,motivo);setAnulando(null);}} />
        </Modal>
      )}
    </div>
  );
}

// El formulario de IVA es único (Vendedores y Gastos): components/forms/FormIvaMensual.jsx
export { FormIvaMensual };

// Pago a vendedor (08/10/2026): se ingresa el TOTAL realmente transferido y el sistema lo reparte en
// pago de comisión (hasta la comisión pendiente del período) y extra por gestión (el excedente, del mismo período).
const nuevoIdPago=()=>"pv_"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
export function FormPagoVendedorSimple({ vendedores, ocs, ivaMensual, pagosVendedor, cierres=null, onSave, inicial }) {
  const [vendedorId,setVendedorId]=useState(inicial?.vendedorId||vendedores[0]?.id||"");
  const [mes,setMes]=useState(Number(inicial?.mes)||new Date().getMonth()+1); const [anio,setAnio]=useState(Number(inicial?.anio)||new Date().getFullYear());
  const evInicial=evaluarPagoVendedor({vendedorId,mes,anio,monto:0,ocs,ivaMensual,pagosVendedor,cierres});
  const [monto,setMonto]=useState(String(inicial?.monto??evInicial.pendienteAntes??""));
  const [fecha,setFecha]=useState(new Date().toLocaleDateString("sv-SE"));
  const [referencia,setReferencia]=useState(""); const [observacion,setObservacion]=useState("");
  const [revisar,setRevisar]=useState(false);
  const [confirmaProvisoria,setConfirmaProvisoria]=useState(false); // pago sobre comisión provisoria o del mes en curso: confirmación explícita
  const [err,setErr]=useState(""); const [saving,setSaving]=useState(false);
  const [idPago]=useState(nuevoIdPago);   // fijo mientras el formulario está abierto: un doble envío no crea dos pagos
  const MESES=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  const vend=vendedores.find(v=>v.id===vendedorId);
  const labelMes=`${MESES[mes-1]}/${anio}`;
  const ev=evaluarPagoVendedor({vendedorId,mes,anio,monto:Number(monto)||0,ocs,ivaMensual,pagosVendedor,cierres});
  const parecido=pagoParecido({pagosVendedor,vendedorId,mes,anio,fecha,monto});
  const cambiarPeriodo=(v,m,a)=>{ setRevisar(false); setConfirmaProvisoria(false); const e=evaluarPagoVendedor({vendedorId:v,mes:Number(m),anio:Number(a),monto:0,ocs,ivaMensual,pagosVendedor,cierres}); setMonto(String(e.pendienteAntes)); };
  const pedirRevision=()=>{
    if(!(Number(monto)>0)){setErr("Indica el monto total transferido");return;}
    if(!fecha){setErr("Indica la fecha de la transferencia");return;}
    setErr(""); setRevisar(true);
  };
  // Comisión no definitiva (provisoria o del mes en curso): se puede registrar una transferencia real, pero con confirmación
  // explícita, y la nota del pago lo deja escrito.
  const noDefinitiva=ev.provisoria||ev.enCurso;
  const motivoNoDefinitiva=ev.enCurso?"mes en curso":ev.sinIvaRegistrado?"IVA sin registrar":"falta el total del F29";
  const handleSave=async()=>{
    if(noDefinitiva&&!confirmaProvisoria){setErr("Confirma que la transferencia ya se realizó y que se registra sobre una comisión no definitiva");return;}
    setErr(""); setSaving(true);
    try{await onSave({id:idPago,vendedorId,monto:Math.round(Number(monto)),fecha,mes:Number(mes),anio:Number(anio),referencia,observacion,label:`Ventas de ${labelMes}`,
      avisoProvisoria:noDefinitiva?`Pagado sobre comisión provisoria (${motivoNoDefinitiva}): confirmado por el usuario`:""});}
    catch(e){setErr(e.message);}finally{setSaving(false);}
  };
  const Linea=({k,v,fuerte,tono,dato})=>(
    <div style={{display:"flex",justifyContent:"space-between",gap:8,padding:"3px 0"}}>
      <span>{k}</span><span data-desglose={dato} style={{fontFamily:MONO,fontWeight:fuerte?700:500,color:tono||C.ink}}>{fmt.money(v)}</span>
    </div>
  );
  return (
    <div data-form-pago-vendedor>
      <Field label="Vendedor" required><select style={selStyle} value={vendedorId} disabled={revisar} onChange={e=>{setVendedorId(e.target.value);cambiarPeriodo(e.target.value,mes,anio);}}>{vendedores.map(v=><option key={v.id} value={v.id}>{v.nombre}</option>)}</select></Field>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <Field label="Mes de la comisión" required><select style={selStyle} value={mes} disabled={revisar} onChange={e=>{setMes(Number(e.target.value));cambiarPeriodo(vendedorId,e.target.value,anio);}}>{MESES.map((m,i)=><option key={i} value={i+1}>{m}</option>)}</select></Field>
        <Field label="Año" required><input style={iMono} type="number" value={anio} disabled={revisar} onChange={e=>{setAnio(Number(e.target.value));cambiarPeriodo(vendedorId,mes,e.target.value);}} /></Field>
      </div>
      <div style={{background:C.paper,borderRadius:8,padding:"10px 12px",marginBottom:12,fontSize:13,color:C.inkMuted,lineHeight:1.5}}>
        <Linea k={`Comisión calculada · ${labelMes}`} v={ev.comision} dato="comision" />
        <Linea k="Comisión ya pagada" v={ev.pagadoAntes} dato="pagada" />
        <Linea k="Saldo pendiente" v={ev.pendienteAntes} fuerte dato="pendiente" />
        {ev.porRevisar.length>0&&<div data-aviso-por-revisar style={{color:C.warnText,fontWeight:600,marginTop:4}}><Ic n="⚠"/> {ev.porRevisar.length} OC por revisar en {labelMes} ({ev.porRevisar.map(r=>r.numero_oc).join(", ")}): {ev.porRevisar.some(r=>!r.incluida)?"no se incluyen en este pago ni se marcan pagadas hasta revisarlas.":"ya están en un pago histórico; no se vuelven a pagar."}</div>}
        {ev.cerrada&&<div data-aviso-cerrada style={{color:C.inkMuted,marginTop:4}}>🔒 Liquidación cerrada: comisión reconocida {fmt.money(ev.comision)}. Lo que exceda lo pendiente se registra como extra de gestión (la base no acepta más comisión que la reconocida).</div>}
        {(ev.ajustesPorRevisar||[]).length>0&&<div data-aviso-ajustes-pago style={{color:C.warnText,marginTop:4}}>{ev.ajustesPorRevisar.length} ajuste{ev.ajustesPorRevisar.length>1?"s":""} por revisar en este mes: no se incluye{ev.ajustesPorRevisar.length>1?"n":""} en este pago hasta que un administrador lo{ev.ajustesPorRevisar.length>1?"s":""} apruebe.</div>}
        {ev.refacturadasFuera.length>0&&<div data-aviso-refacturadas style={{color:C.inkFaint,marginTop:4}}>No se incluyen aquí (refacturadas; su comisión no se repite): {ev.refacturadasFuera.map(textoNoIncluida).join(" · ")}</div>}
        {ev.ajusteUtilidadTotal?<div data-aviso-ajuste style={{color:C.inkFaint,marginTop:4}}>Ajuste de utilidad por revisar (aparte, no incluido en este pago): {ev.ajusteUtilidadTotal>0?"+":"−"}{fmt.money(Math.abs(ev.ajusteUtilidadTotal))}</div>:null}
        {ev.enCurso&&<div data-aviso-en-curso style={{color:C.warnText,fontWeight:600,marginTop:4}}><Ic n="⚠"/> {labelMes} es el mes en curso: su comisión todavía no es exigible y seguirá cambiando con las ventas del mes.</div>}
        {ev.provisoria&&<div data-aviso-provisoria style={{color:C.warnText,fontWeight:600,marginTop:4}}><Ic n="⚠"/> Comisión provisoria: {ev.sinIvaRegistrado?`el IVA de ${labelMes} no está registrado`:`falta el total del F29 (IVA + PPM) de ${labelMes}`}. Puede cambiar al registrarlo; si baja, la diferencia quedará como saldo por regularizar (el pago no se reclasifica solo).</div>}
      </div>
      <Field label="Monto total transferido ($)" required hint="Lo que salió realmente de la cuenta. Puede ser menor, igual o mayor que el saldo pendiente.">
        <input data-monto-transferido style={iMono} type="number" inputMode="numeric" min="0" value={monto} disabled={revisar} onChange={e=>setMonto(e.target.value)} />
      </Field>
      <div data-desglose-pago style={{background:C.tealLight,borderRadius:8,padding:"10px 12px",marginBottom:12,fontSize:13,color:C.tealDark,lineHeight:1.5}}>
        <Linea k="Pago de comisión" v={ev.pagoComision} fuerte tono={C.tealDark} dato="pago_comision" />
        <Linea k="Extra por gestión" v={ev.extraGestion} fuerte tono={C.tealDark} dato="extra_gestion" />
        <div style={{fontSize:12,marginTop:2}}>Saldo de comisión de {labelMes} después de este pago: <b data-desglose="pendiente_despues">{fmt.money(ev.pendiente)}</b>{ev.extraGestion>0?" · el extra es gestión de este mes: no aumenta la comisión ni pasa a otro mes":""}</div>
      </div>
      <Field label="Fecha efectiva de la transferencia" required><input style={iStyle} type="date" value={fecha} disabled={revisar} onChange={e=>setFecha(e.target.value)} /></Field>
      <Field label="Referencia o comprobante bancario"><input style={iStyle} value={referencia} disabled={revisar} onChange={e=>setReferencia(e.target.value)} placeholder="Opcional" /></Field>
      <Field label="Observación"><input style={iStyle} value={observacion} disabled={revisar} onChange={e=>setObservacion(e.target.value)} placeholder="Opcional" /></Field>
      {err&&<div style={{background:C.dangerLight,color:C.dangerText,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:10,fontWeight:500}}>{err}</div>}
      {!revisar?(
        <button data-revisar-pago onClick={pedirRevision} style={btnP(C.teal)}>Revisar pago</button>
      ):(
        <div data-vista-previa style={{border:`1px solid ${C.teal}`,borderRadius:12,padding:"12px 14px"}}>
          <div style={{fontSize:13,fontWeight:700,color:C.ink,marginBottom:6}}>Vista previa · una sola transferencia</div>
          <div style={{fontSize:13,color:C.inkMuted,lineHeight:1.6,marginBottom:8}}>
            {vend?.nombre} · {labelMes} · {fecha?`${fecha.slice(8,10)}-${fecha.slice(5,7)}-${fecha.slice(0,4)}`:""}{referencia.trim()?` · ref. ${referencia.trim()}`:""}<br/>
            Total transferido <b style={{color:C.ink}}>{fmt.money(ev.total)}</b> = comisión <b style={{color:C.ink}}>{fmt.money(ev.pagoComision)}</b> + extra por gestión <b style={{color:C.ink}}>{fmt.money(ev.extraGestion)}</b><br/>
            Comisión de {labelMes}: pendiente {fmt.money(ev.pendienteAntes)} → {fmt.money(ev.pendiente)}{ev.completo&&ev.ocIds.length?` · ${ev.ocIds.length} OC quedan con comisión pagada`:""}
          </div>
          {noDefinitiva&&(
            <label data-confirmar-provisoria style={{display:"flex",gap:8,alignItems:"flex-start",background:C.warnLight,border:`1px solid ${C.warn}55`,borderRadius:8,padding:"8px 10px",fontSize:12,color:C.warnText,fontWeight:600,marginBottom:8,lineHeight:1.45,cursor:"pointer"}}>
              <input type="checkbox" checked={confirmaProvisoria} onChange={e=>setConfirmaProvisoria(e.target.checked)} style={{marginTop:1,width:18,height:18,flexShrink:0}} />
              <span>Pago sobre una comisión {ev.enCurso?"del MES EN CURSO":"PROVISORIA"} ({motivoNoDefinitiva}). Confirmo que esta transferencia ya se realizó. La comisión puede cambiar al registrar el IVA y el F29; si baja, la diferencia quedará como saldo por regularizar.</span>
            </label>
          )}
          {parecido&&<div data-aviso-duplicado style={{fontSize:12,color:C.dangerText,fontWeight:600,marginBottom:8}}><Ic n="⚠"/> Ya hay un pago de {fmt.money(totalTransferido(parecido))} a {vend?.nombre} para {labelMes} con esta misma fecha. Confirma solo si es una transferencia distinta.</div>}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            <button onClick={()=>{setRevisar(false);setConfirmaProvisoria(false);}} disabled={saving} style={btnG}>Corregir</button>
            <button data-confirmar-pago onClick={handleSave} disabled={saving||(noDefinitiva&&!confirmaProvisoria)} style={btnP(saving||(noDefinitiva&&!confirmaProvisoria)?C.inkFaint:C.teal)}>{saving?"Guardando…":"✓ Confirmar pago"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Anulación controlada (solo administrador): el pago se conserva con fecha, usuario y motivo, y deja de contar.
export function FormAnularPago({ pago, vendedor, onAnular }) {
  const [motivo,setMotivo]=useState(""); const [err,setErr]=useState(""); const [saving,setSaving]=useState(false);
  return (
    <div>
      <div style={{background:C.paper,borderRadius:8,padding:"10px 12px",marginBottom:12,fontSize:13,color:C.inkMuted,lineHeight:1.6}}>
        {vendedor?.nombre} · {String(pago.mes).padStart(2,"0")}/{pago.anio} · {pago.fecha?fmt.date(String(pago.fecha).slice(0,10)):"—"}<br/>
        Transferido {fmt.money(totalTransferido(pago))}{pago.monto_transferido!=null?` (comisión ${fmt.money(Number(pago.monto_pagado)||0)} + gestión ${fmt.money(extraGestion(pago))})`:""}<br/>
        El pago queda guardado como anulado y deja de contar en la comisión y en la caja.
      </div>
      <Field label="Motivo de la anulación" required><input data-motivo-anulacion style={iStyle} value={motivo} onChange={e=>setMotivo(e.target.value)} /></Field>
      {err&&<div style={{background:C.dangerLight,color:C.dangerText,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:10,fontWeight:500}}>{err}</div>}
      <button data-confirmar-anulacion disabled={saving} onClick={async()=>{ if(!motivo.trim()){setErr("Indica el motivo");return;} setSaving(true); try{await onAnular(motivo.trim());}catch(e){setErr(e.message);}finally{setSaving(false);} }} style={btnP(saving?C.inkFaint:C.danger)}>{saving?"Anulando…":"Anular pago"}</button>
    </div>
  );
}
