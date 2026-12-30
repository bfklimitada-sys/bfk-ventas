import { useState, useEffect, useMemo } from "react";
import { Field, Modal, Trazabilidad } from "../ui/Basicos";
import { C, MONO, btnP, fmt, iMono, iStyle, btnMini } from "../../lib/theme";
import { Ic, I } from "../ui/Iconos";
import { Seccion, Tarjeta, Badge, Monto, Pestanas, PanelPestana, BarraAcciones, BotonPrincipal, BotonSecundario } from "../ui/Sistema";
import { MEDIO_APORTE_SIN_BANCO } from "../../lib/mediosPago";

import { hoyChile } from "../../lib/fechaChile";
import { deudaPorFinanciador, desgloseDeuda, movimientosVP, ventasPendientesVP } from "../../lib/deudaFinanciadores";
function FormAporte({ aporte, socios, onSave, onEliminar }) {
  const [socio,setSocio]=useState(aporte?.socio&&aporte.socio!=="Por asignar"?aporte.socio:"");
  const [tipo,setTipo]=useState(aporte?.tipo||"aporte");
  const [monto,setMonto]=useState(aporte?.monto??"");
  const [fecha,setFecha]=useState(aporte?.fecha?String(aporte.fecha).slice(0,10):hoyChile());
  const [medio,setMedio]=useState(aporte?.medio||"");
  const [notas,setNotas]=useState(aporte?.notas||"");
  const [err,setErr]=useState(""); const [saving,setSaving]=useState(false);
  const guardar=async()=>{
    if(!socio.trim()){setErr("Indica el socio");return;}
    if(!monto||Number(monto)<=0){setErr("Indica el monto");return;}
    setErr("");setSaving(true);
    try{ await onSave({id:aporte?.id,socio:socio.trim(),tipo,monto:Number(monto),fecha,medio:medio.trim(),notas:notas.trim()}); }
    catch(e){setErr(e.message);setSaving(false);}
  };
  return (
    <div>
      <Field label="Socio" required hint="Elige uno o escribe un nombre nuevo">
        <input style={iStyle} list="lista-socios" value={socio} onChange={e=>setSocio(e.target.value)} placeholder="ej: Kevin Vergara" />
        <datalist id="lista-socios">
          {(socios||[]).map(n=><option key={n} value={n} />)}
        </datalist>
      </Field>
      <Field label="Tipo">
        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>setTipo("aporte")} style={{flex:1,padding:"9px",borderRadius:8,cursor:"pointer",fontWeight:600,fontSize:13,
            border:`1px solid ${tipo==="aporte"?C.ok:C.border}`,background:tipo==="aporte"?C.okLight:C.card,color:tipo==="aporte"?C.ok:C.inkMuted}}>+ Aporte</button>
          <button onClick={()=>setTipo("retiro")} style={{flex:1,padding:"9px",borderRadius:8,cursor:"pointer",fontWeight:600,fontSize:13,
            border:`1px solid ${tipo==="retiro"?C.danger:C.border}`,background:tipo==="retiro"?C.dangerLight:C.card,color:tipo==="retiro"?C.danger:C.inkMuted}}>− Retiro</button>
        </div>
      </Field>
      <Field label="Monto ($)" required><input style={iMono} type="number" value={monto} onChange={e=>setMonto(e.target.value)} /></Field>
      <Field label="Fecha" required><input style={iStyle} type="date" value={fecha} onChange={e=>setFecha(e.target.value)} /></Field>
      <Field label="Medio" hint={`Opcional. "${MEDIO_APORTE_SIN_BANCO}": aporte histórico que no se suma a la caja BancoEstado.`}><input style={iStyle} list="medios-aporte" value={medio} onChange={e=>setMedio(e.target.value)} placeholder="transferencia, efectivo…" /><datalist id="medios-aporte"><option value="Transferencia" /><option value="Efectivo" /><option value={MEDIO_APORTE_SIN_BANCO} /></datalist></Field>
      <Field label="Notas" hint="Opcional"><input style={iStyle} value={notas} onChange={e=>setNotas(e.target.value)} /></Field>
      {err&&<div style={{background:C.dangerLight,color:C.dangerText,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:10,fontWeight:500}}>{err}</div>}
      <button onClick={guardar} disabled={saving} style={btnP(saving?C.inkFaint:tipo==="retiro"?C.danger:C.ok)}>
        {saving?"Guardando…":aporte?"✓ Guardar cambios":tipo==="retiro"?"✓ Registrar retiro":"✓ Registrar aporte"}
      </button>
      {aporte&&onEliminar&&(
        <button onClick={async()=>{ if(window.confirm("¿Eliminar este movimiento?")) await onEliminar(aporte.id); }}
          style={{width:"100%",background:"none",border:`1px solid ${C.danger}`,color:C.dangerText,borderRadius:8,padding:"8px 12px",fontSize:12,fontWeight:500,cursor:"pointer",marginTop:8}}>
          <Ic n="🗑"/> Eliminar movimiento
        </button>
      )}
    </div>
  );
}

// Deuda por financiador (30/12/2026): incluye Mercado Público y Ventas privadas, con su desglose. aportantesVP = vista
// vp_fin_aportantes (solo lo que el usuario puede ver); cargarFinVP(persona) trae sus aportes y devoluciones al abrir la cartola.
export function PanelFinanciamiento({ financiadores, ocs, ajustes, perfiles, onAjustar, aportes, onGuardarAporte, onEliminarAporte, onAbonar, pagoFinSueltos, difsHistoricas, extraVP = null,
  aportantesVP = [], ventasVP = [], cargarFinVP = null, onAbrirVenta = null }) {
  const [nuevoAporte,setNuevoAporte]=useState(false);
  const [editAporte,setEditAporte]=useState(null);
  const [selFin,setSelFin]=useState(null);
  const [verSinDeuda,setVerSinDeuda]=useState(false);
  const [ajustando,setAjustando]=useState(null);
  const [verSolo,setVerSolo]=useState(null);
  const [pestana,setPestana]=useState("deuda");
  const deuda=useMemo(()=>deudaPorFinanciador(financiadores,aportantesVP),[financiadores,aportantesVP]);
  // Movimientos de Ventas privadas de la persona abierta (se leen solo al abrir su cartola).
  const [finVP,setFinVP]=useState(null);
  const filaSel=selFin!=null?deuda.filas.find(f=>f.clave===selFin)||null:null;
  const conVP=!!filaSel&&(filaSel.vp!==0||filaSel.vpAportado>0);
  useEffect(()=>{
    if(!filaSel||!conVP||!cargarFinVP){setFinVP(null);return;}
    let vivo=true; setFinVP({clave:filaSel.clave,estado:"cargando"});
    cargarFinVP({financiadorId:filaSel.id,clave:filaSel.clave})
      .then(r=>{ if(vivo) setFinVP({clave:filaSel.clave,estado:"ok",...r}); })
      .catch(e=>{ if(vivo) setFinVP({clave:filaSel.clave,estado:"error",error:e?.message||String(e)}); });
    return ()=>{vivo=false;};
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[selFin,conVP,filaSel?.vp,filaSel?.vpAportado]);

  const cartola=(finId)=>{
    // Regla 3 (Fase 4B): la venta propia no genera deuda con el financiador; no entra en su cartola.
    const compras=(ocs||[]).filter(o=>o.financiador_id===finId&&!o.es_venta_propia&&(o.eventos_compra||[]).length>0).map(o=>{
      const primerEvento=(o.eventos_compra||[]).slice().sort((a,b)=>new Date(a.fecha)-new Date(b.fecha))[0];
      // El monto sale de costo_total (lo mismo que usa el saldo de deuda),
      // no de sumar los eventos — así nunca pueden desalinearse si alguien
      // corrige el costo desde "Editar datos" sin tocar el evento original.
      return {tipo:"compra", fecha:primerEvento.fecha, oc:o.numero_oc, monto:o.costo_total||0, categoria:"Compra", creadoEn:primerEvento.creadoEn, creadoPor:primerEvento.creado_por};
    });
    const pagos=(ocs||[]).flatMap(o=>(o.eventos_pago_financiamiento||[]).filter(e=>{
      return e.financiador_id===finId;
    }).map(e=>({tipo:"pago",fecha:e.fecha,oc:o.numero_oc||"—",monto:-(e.monto||0),categoria:"Pago",creadoEn:e.creadoEn,creadoPor:e.creado_por})));
    // Pagos a financiadores que no están ligados a una OC (oc_id vacío).
    const sueltos=(pagoFinSueltos||[]).filter(e=>e.financiador_id===finId).map(e=>({
      tipo:"pago",fecha:e.fecha,oc:"—",monto:-(e.monto||0),categoria:"Pago",detalle:"Pago sin OC asignada",sinOC:true,creadoEn:e.creadoEn,creadoPor:e.creado_por}));
    const ajustesF=(ajustes||[]).filter(a=>a.financiador_id===finId).map(a=>({
      tipo:"ajuste",fecha:a.fecha,oc:"—",monto:a.monto_ajuste||0,categoria:"Otro",detalle:a.motivo,creadoEn:a.creadoEn,creadoPor:a.creado_por,
    }));
    const vp=finVP&&finVP.estado==="ok"&&finVP.clave===selFin?movimientosVP({aportes:finVP.aportes,devoluciones:finVP.devoluciones,ventas:ventasVP}):[];
    return [...compras,...pagos,...sueltos,...ajustesF,...vp].sort((a,b)=>b.fecha>a.fecha?1:-1);
  };

  if(selFin) {
    const fin=financiadores.find(f=>f.id===selFin);
    const fila=filaSel||{clave:selFin,id:fin?.id,nombre:fin?.nombre,catalogo:!!fin,mp:Number(fin?.saldo_deuda)||0,vp:0,total:Number(fin?.saldo_deuda)||0};
    const movs=cartola(selFin);
    const pendVP=finVP&&finVP.estado==="ok"&&finVP.clave===selFin?ventasPendientesVP({aportes:finVP.aportes,devoluciones:finVP.devoluciones,ventas:ventasVP}):[];
    return (
      <div>
        <button onClick={()=>setSelFin(null)} style={{background:"none",border:"none",color:C.tealDark,fontWeight:600,fontSize:13,cursor:"pointer",marginBottom:12,padding:0}}>← Volver</button>
        <div style={{background:`linear-gradient(135deg,${C.night},${C.nightSoft})`,borderRadius:16,padding:"18px 20px",marginBottom:16}}>
          <div style={{fontSize:12,color:C.inkOnDark,marginBottom:4}}>{fila.nombre}</div>
          <div data-saldo-financiador={fila.mp} data-deuda-total={fila.total} style={{fontFamily:MONO,fontWeight:700,fontSize:28,color:fila.total<0?C.ok:C.danger,letterSpacing:-1}}>{fmt.money(Math.abs(fila.total))}</div>
          <div style={{fontSize:12,color:C.inkOnDark,marginTop:4}}>{fin?.tipo==="propio"?"Fondos propios (Cuenta BFK): no es deuda con un financiador":fila.total<0?"Saldo a favor de BFK (se pagó más de lo adeudado)":"Deuda actual"}{fila.vp!==0?" total":""} · calculada por la base desde compras, pagos, ajustes{fila.vp!==0||!fila.catalogo?" y aportes de ventas privadas":""}</div>
          {(fila.vp!==0||!fila.catalogo)&&<div data-desglose-deuda style={{display:"flex",flexWrap:"wrap",gap:"4px 16px",marginTop:10,paddingTop:10,borderTop:"1px solid rgba(255,255,255,.14)",fontSize:12,color:C.inkOnDark}}>
            <span>Mercado Público <b data-deuda-mp style={{fontFamily:MONO,color:"#fff"}}>{fila.mp<0?"a favor de BFK ":""}{fmt.money(Math.abs(fila.mp))}</b></span>
            <span>Ventas privadas <b data-deuda-vp style={{fontFamily:MONO,color:"#fff"}}>{fmt.money(fila.vp)}</b></span>
          </div>}
        </div>
        {(difsHistoricas||[]).filter(d=>d.entidad==="financiador"&&d.entidad_id===fin?.id).map(d=>(
          <div key={d.id} data-diferencia-financiador={fin?.id} style={{background:C.warnLight,borderRadius:8,padding:"9px 12px",marginBottom:10,fontSize:12,color:C.warnText,lineHeight:1.45,fontWeight:500}}>
            <Ic n="⚠"/> Corrección histórica pendiente de aprobación: se conserva el saldo guardado ({fmt.money(Number(d.valor_registrado))}); con los movimientos registrados sería {fmt.money(Number(d.valor_eventos))}. {d.causa}.
          </div>
        ))}
        {fin&&fin.tipo!=="propio"&&<>
          <button onClick={()=>onAbonar&&onAbonar(fin?.id)} style={{...btnP(C.teal),marginBottom:8}}><Ic n="💸"/> Abonar a {fin?.nombre}{fila.vp!==0?" · Mercado Público":""}</button>
          <button onClick={()=>setAjustando(fin)} style={{...btnP(C.nightSoft),marginBottom:fila.vp!==0?8:16}}>Ajustar saldo{fila.vp!==0?" de Mercado Público":""} manualmente</button>
        </>}
        {(fila.vp!==0||!fila.catalogo)&&<div data-devolucion-vp style={{background:C.paper,border:`1px solid ${C.border}`,borderRadius:12,padding:"10px 13px",marginBottom:16,fontSize:12,color:C.inkMuted,lineHeight:1.5}}>
          <div style={{fontWeight:700,color:C.ink,fontSize:13,marginBottom:4}}>Devolver lo de Ventas privadas</div>
          {fila.catalogo?"El abono de arriba se aplica a Mercado Público (FIFO). ":""}Lo aportado a ventas privadas se devuelve en cada orden de venta («Registrar devolución»), sin exceder lo pendiente.
          {finVP?.clave===selFin&&finVP.estado==="cargando"&&<div style={{marginTop:6}}>Cargando ventas privadas…</div>}
          {finVP?.clave===selFin&&finVP.estado==="error"&&<div style={{marginTop:6,color:C.dangerText}}>No se pudieron cargar los movimientos de ventas privadas: {finVP.error}</div>}
          {pendVP.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:8}}>
            {pendVP.map(v=><button key={v.ventaId} type="button" data-ir-venta-vp={v.folio} onClick={()=>onAbrirVenta&&onAbrirVenta(v.ventaId)} disabled={!onAbrirVenta}
              style={{...btnMini("marca"),minHeight:36}}>{v.folio} · pendiente {fmt.money(v.pendiente)}</button>)}
          </div>}
        </div>}

        {(()=>{
          const compras=movs.filter(m=>m.tipo==="compra");
          const pagos=movs.filter(m=>m.tipo==="pago");
          const totalCompras=compras.reduce((s,m)=>s+m.monto,0);
          const totalPagos=pagos.reduce((s,m)=>s-m.monto,0); // los pagos se guardan en negativo
          const hayVP=movs.some(m=>m.canal==="vp");
          const parte=(lista,signo)=>{ const vp=lista.filter(m=>m.canal==="vp").reduce((s,m)=>s+signo*m.monto,0); const tot=lista.reduce((s,m)=>s+signo*m.monto,0);
            return `Mercado Público ${fmt.money(tot-vp)} · Ventas privadas ${fmt.money(vp)}`; };
          return (
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              <button onClick={()=>setVerSolo(v=>v==="compra"?null:"compra")}
                style={{flex:1,textAlign:"left",cursor:"pointer",background:verSolo==="compra"?C.infoLight:C.card,
                  border:`1px solid ${verSolo==="compra"?C.info:C.border}`,borderRadius:12,padding:"11px 13px"}}>
                <div style={{fontSize:12,fontWeight:700,color:C.inkFaint,textTransform:"uppercase",marginBottom:4}}>Compras realizadas</div>
                <div style={{fontFamily:MONO,fontWeight:700,fontSize:16,color:C.ink}}>{fmt.money(totalCompras)}</div>
                {hayVP&&<div data-desglose-compras style={{fontSize:12,color:C.inkMuted,marginTop:2}}>{parte(compras,1)}</div>}
                <div style={{fontSize:12,color:C.inkMuted,marginTop:2}}>{compras.length} {hayVP?(compras.length===1?"compra o aporte":"compras y aportes"):`compra${compras.length!==1?"s":""}`} · toca para ver{verSolo==="compra"?" (viendo)":""}</div>
              </button>
              <button onClick={()=>setVerSolo(v=>v==="pago"?null:"pago")}
                style={{flex:1,textAlign:"left",cursor:"pointer",background:verSolo==="pago"?C.okLight:C.card,
                  border:`1px solid ${verSolo==="pago"?C.ok:C.border}`,borderRadius:12,padding:"11px 13px"}}>
                <div style={{fontSize:12,fontWeight:700,color:C.inkFaint,textTransform:"uppercase",marginBottom:4}}>Abonos realizados</div>
                <div style={{fontFamily:MONO,fontWeight:700,fontSize:16,color:C.ok}}>{fmt.money(totalPagos)}</div>
                {hayVP&&<div data-desglose-abonos style={{fontSize:12,color:C.inkMuted,marginTop:2}}>{parte(pagos,-1)}</div>}
                <div style={{fontSize:12,color:C.inkMuted,marginTop:2}}>{pagos.length} {hayVP?(pagos.length===1?"abono o devolución":"abonos y devoluciones"):`abono${pagos.length!==1?"s":""}`} · toca para ver{verSolo==="pago"?" (viendo)":""}</div>
              </button>
            </div>
          );
        })()}

        <div style={{fontSize:12,fontWeight:700,color:C.inkMuted,marginBottom:8,textTransform:"uppercase"}}>
          {verSolo==="compra"?`Solo compras (${movs.filter(m=>m.tipo==="compra").length})`:verSolo==="pago"?`Solo abonos (${movs.filter(m=>m.tipo==="pago").length})`:"Cartola de movimientos"}
          {verSolo&&<button onClick={()=>setVerSolo(null)} style={{marginLeft:8,background:"none",border:"none",color:C.tealDark,fontSize:12,fontWeight:600,cursor:"pointer",textTransform:"none"}}>ver todo</button>}
        </div>
        {(verSolo?movs.filter(m=>m.tipo===verSolo):movs).length===0&&<div style={{textAlign:"center",padding:20,color:C.inkFaint,fontSize:13}}>Sin movimientos registrados.</div>}
        {(verSolo?movs.filter(m=>m.tipo===verSolo):movs).length>0&&(
          <div style={{overflowX:"auto",overflowY:"auto",maxHeight:440,border:`1px solid ${C.border}`,borderRadius:12,marginBottom:16}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
              <thead>
                <tr style={{background:"#EEF1F5"}}>
                  <th style={{position:"sticky",top:0,zIndex:1,background:"#EEF1F5",textAlign:"left",padding:"8px 10px",color:C.inkMuted,fontWeight:700,fontSize:12,textTransform:"uppercase",whiteSpace:"nowrap"}}>Fecha</th>
                  <th style={{position:"sticky",top:0,zIndex:1,background:"#EEF1F5",textAlign:"left",padding:"8px 10px",color:C.inkMuted,fontWeight:700,fontSize:12,textTransform:"uppercase"}}>Tipo</th>
                  <th style={{position:"sticky",top:0,zIndex:1,background:"#EEF1F5",textAlign:"left",padding:"8px 10px",color:C.inkMuted,fontWeight:700,fontSize:12,textTransform:"uppercase"}}>OC / Detalle</th>
                  <th style={{position:"sticky",top:0,zIndex:1,background:"#EEF1F5",textAlign:"left",padding:"8px 10px",color:C.inkMuted,fontWeight:700,fontSize:12,textTransform:"uppercase",whiteSpace:"nowrap"}}>Registrado por</th>
                  <th style={{position:"sticky",top:0,zIndex:1,background:"#EEF1F5",textAlign:"right",padding:"8px 10px",color:C.inkMuted,fontWeight:700,fontSize:12,textTransform:"uppercase",whiteSpace:"nowrap"}}>Monto</th>
                </tr>
              </thead>
              <tbody>
                {(verSolo?movs.filter(m=>m.tipo===verSolo):movs).map((m,i)=>{
                  const nombreQuien=perfiles?.find(p=>p.id===m.creadoPor)?.nombre||"Ajuste de validación";
                  return (
                    <tr key={i} style={{borderTop:`1px solid ${C.border}`,background:i%2?C.card:"transparent"}}>
                      <td style={{padding:"7px 10px",color:C.inkMuted,whiteSpace:"nowrap"}}>{fmt.date(m.fecha)}</td>
                      <td style={{padding:"7px 10px",color:C.ink,fontWeight:600}}>{m.categoria}</td>
                      <td style={{padding:"7px 10px",color:C.inkMuted}}>{m.oc!=="—"?m.oc:(m.detalle||"—")}{m.sinOC&&<span style={{marginLeft:6,background:C.warnLight,color:C.warn,borderRadius:12,padding:"1px 7px",fontSize:12,fontWeight:600,whiteSpace:"nowrap"}}>Sin OC</span>}</td>
                      <td style={{padding:"7px 10px",color:C.inkMuted,whiteSpace:"nowrap"}}>{nombreQuien}</td>
                      <td style={{padding:"7px 10px",textAlign:"right",fontFamily:MONO,fontWeight:700,whiteSpace:"nowrap",color:m.monto>=0?C.danger:C.ok}}>
                        {m.monto>=0?"+":""}{fmt.money(m.monto)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{borderTop:`2px solid ${C.border}`,background:"#EEF1F5"}}>
                  <td colSpan={4} style={{padding:"8px 10px",fontWeight:700,color:C.ink,fontSize:12}}>Total {verSolo==="compra"?"compras":verSolo==="pago"?"abonos":"neto"}</td>
                  <td style={{padding:"8px 10px",textAlign:"right",fontFamily:MONO,fontWeight:700,fontSize:13,color:C.ink,whiteSpace:"nowrap"}}>
                    {fmt.money((verSolo?movs.filter(m=>m.tipo===verSolo):movs).reduce((s,m)=>s+m.monto,0))}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        {ajustando&&(
          <Modal title={`Ajustar saldo · ${ajustando.nombre}`} onClose={()=>setAjustando(null)}>
            <FormAjusteSaldo financiador={ajustando} onSave={async(data)=>{await onAjustar(data);setAjustando(null);}} />
          </Modal>
        )}
      </div>
    );
  }

  return (
    <div>
      <BarraAcciones>
        <BotonPrincipal onClick={()=>onAbonar&&onAbonar()}><Ic n="💸"/> Abonar a un financiador</BotonPrincipal>
        <BotonSecundario onClick={()=>{setPestana("aportes");setNuevoAporte(true);}}>+ Registrar aporte o retiro</BotonSecundario>
      </BarraAcciones>
      <Pestanas etiqueta="Financiamiento" activa={pestana} onCambiar={setPestana} items={[
        {key:"deuda",label:"Deuda por financiador"},
        {key:"aportes",label:"Aportes de socios",n:(aportes||[]).filter(a=>a.socio==="Por asignar").length||null,tono:"warn"},
      ]} />
      <PanelPestana visible={pestana==="deuda"} titulo="Deuda a financiadores">
      {/* ── 1. Deuda a financiadores ── */}
      <Seccion nota="Incluye lo financiado en Mercado Público y en Ventas privadas. Toca un financiador para ver su cartola. En Mercado Público los abonos se reparten por FIFO (OC más antigua primero); en Ventas privadas la devolución se registra en cada orden de venta.">
      {(()=>{
        const {conDeuda,enCero}=deuda;
        return (<>
      {conDeuda.length===0&&<Tarjeta><span style={{fontSize:14,color:C.okText,fontWeight:600}}>✓ Sin deuda con financiadores</span></Tarjeta>}
      {conDeuda.map(f=>(
        <Tarjeta key={f.clave} onClick={()=>setSelFin(f.clave)} padding="14px 16px">
          <div data-deuda-financiador={f.id||f.nombre} data-deuda-total={f.total} data-deuda-mp={f.mp} data-deuda-vp={f.vp} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
            <div style={{minWidth:0}}>
              <div style={{fontWeight:700,fontSize:16,color:C.ink,lineHeight:1.25}}>{f.nombre}</div>
              {f.vp!==0&&<div data-desglose-financiador style={{fontSize:12,color:C.inkMuted,marginTop:3,lineHeight:1.4}}>{desgloseDeuda(f,fmt.money)}</div>}
              <div style={{marginTop:6}}><Badge tono="neutro">Ver cartola <Ic n="chevR"/></Badge></div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:12,color:C.inkMuted,marginBottom:2}}>{f.total<0?"A favor de BFK":f.vp!==0?"Deuda total":"Deuda actual"}</div>
              <Monto tam="lg" tono={f.total>0?"danger":"ok"}>{fmt.money(Math.abs(f.total))}</Monto>
            </div>
          </div>
        </Tarjeta>
      ))}
      {enCero.length>0&&(
        <div style={{marginTop:4,marginBottom:6}}>
          <button type="button" onClick={()=>setVerSinDeuda(v=>!v)} aria-expanded={verSinDeuda}
            style={{display:"block",width:"100%",textAlign:"left",background:"none",border:"none",fontSize:12,color:C.inkMuted,cursor:"pointer",padding:"10px 2px",minHeight:36,font:"inherit",fontSize:12}}>
            {verSinDeuda?"− Ocultar":"+"} {enCero.length} financiador{enCero.length>1?"es":""} sin deuda
          </button>
          {verSinDeuda&&enCero.map(f=>(
            <Tarjeta key={f.clave} onClick={()=>setSelFin(f.clave)} padding="11px 14px" style={{background:C.paper,marginBottom:6}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
                <span style={{fontWeight:500,fontSize:14,color:C.inkMuted,minWidth:0,overflowWrap:"anywhere"}}>{f.nombre}</span>
                <Monto tam="sm" tono="ok">{fmt.money(f.total)}</Monto>
              </div>
            </Tarjeta>
          ))}
        </div>
      )}
        </>);
      })()}
      </Seccion>
      {/* Ventas privadas (11/11/2026): sección aparte; no cambia la deuda ni la cartola de Mercado Público. */}
      {extraVP}

      </PanelPestana>
      <PanelPestana visible={pestana==="aportes"} titulo="Aportes de socios">
      {/* ── 2. Aportes de socios ── */}
      <div style={{display:"flow-root",clear:"both",position:"relative"}}>
      <Seccion titulo="Saldo por socio"
        nota="Capital que entra o sale de la empresa. Suma a la caja pero no cuenta como venta ni utilidad."
        accion={<button onClick={()=>setNuevoAporte(true)} style={btnMini("marca")}>+ Registrar</button>}>
        {(()=>{
          const lista=aportes||[];
          if(!lista.length) return <div style={{fontSize:13,color:C.inkMuted,padding:"6px 2px"}}>Sin aportes registrados</div>;
          const porSocio={};
          for(const a of lista){
            const m=a.tipo==="retiro"?-(Number(a.monto)||0):(Number(a.monto)||0);
            porSocio[a.socio]=(porSocio[a.socio]||0)+m;
          }
          const total=Object.values(porSocio).reduce((s,v)=>s+v,0);
          return (
            <Tarjeta padding="6px 16px 12px">
              {Object.entries(porSocio).sort((a,b)=>b[1]-a[1]).map(([soc,m])=>(
                <div key={soc} style={{display:"flex",justifyContent:"space-between",alignItems:"center",minHeight:44,borderBottom:`1px solid ${C.border}`}}>
                  <span style={{fontSize:14,color:soc==="Por asignar"?"#B45309":C.ink,fontWeight:500}}>
                    {soc==="Por asignar"?<I t={"⚠ Por asignar"}/>:soc}
                  </span>
                  <Monto tam="sm" tono={m>=0?"ok":"danger"}>{fmt.money(m)}</Monto>
                </div>
              ))}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:12}}>
                <span style={{fontSize:14,fontWeight:700,color:C.ink}}>Total en caja</span>
                <Monto tam="md" tono="ok">{fmt.money(total)}</Monto>
              </div>
            </Tarjeta>
          );
        })()}
      </Seccion>
      </div>

      {/* ── 3. Movimientos de socios ── */}
      {(aportes||[]).length>0&&(
      <Seccion titulo="Movimientos" nota="Toca un movimiento para editarlo.">
        {(aportes||[]).map(a=>(
          <button key={a.id} onClick={()=>setEditAporte(a)}
            style={{width:"100%",textAlign:"left",background:a.socio==="Por asignar"?C.warnLight:C.card,
              border:`1px solid ${a.socio==="Por asignar"?C.warn:C.border}`,
              borderRadius:12,padding:"10px 14px",marginBottom:6,cursor:"pointer",minHeight:52,
              display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
            <span style={{minWidth:0}}>
              <span style={{display:"block",fontSize:14,fontWeight:500,color:C.ink}}>{a.socio}{a.medio?` · ${a.medio}`:""}</span>
              <span style={{display:"block",fontSize:12,color:C.inkMuted}}>{fmt.date(String(a.fecha).slice(0,10))}{a.notas?` · ${a.notas.slice(0,50)}`:""}</span>
            </span>
            <span style={{display:"flex",alignItems:"center",gap:4,flexShrink:0}}>
              <Monto tam="sm" tono={a.tipo==="retiro"?"danger":"ok"}>{a.tipo==="retiro"?"−":"+"}{fmt.money(a.monto)}</Monto>
              <Ic n="chevR"/>
            </span>
          </button>
        ))}
      </Seccion>
      )}
      </PanelPestana>
      {(()=>{
        const socios=Array.from(new Set([
          ...(aportes||[]).map(a=>a.socio).filter(n=>n&&n!=="Por asignar"),
          ...(financiadores||[]).map(f=>f.nombre),
        ])).sort();
        return (<>
          {nuevoAporte&&(
            <Modal title="Aporte o retiro de socio" onClose={()=>setNuevoAporte(false)}>
              <FormAporte socios={socios} onSave={async(d)=>{ await onGuardarAporte(d); setNuevoAporte(false); }} />
            </Modal>
          )}
          {editAporte&&(
            <Modal title="Editar movimiento" onClose={()=>setEditAporte(null)}>
              <FormAporte aporte={editAporte} socios={socios}
                onSave={async(d)=>{ await onGuardarAporte(d); setEditAporte(null); }}
                onEliminar={onEliminarAporte?async(id)=>{ await onEliminarAporte(id); setEditAporte(null); }:undefined} />
            </Modal>
          )}
        </>);
      })()}
    </div>
  );
}

export function FormAjusteSaldo({ financiador, onSave }) {
  const [monto,setMonto]=useState(""); const [tipo,setTipo]=useState("sumar");
  const [motivo,setMotivo]=useState(""); const [fecha,setFecha]=useState(hoyChile());
  const [err,setErr]=useState(""); const [saving,setSaving]=useState(false);
  const handleSave=async()=>{
    if(!monto||Number(monto)<=0){setErr("Indica un monto");return;}
    if(!motivo.trim()){setErr("Indica el motivo");return;}
    setErr(""); setSaving(true);
    const montoFinal=tipo==="sumar"?Number(monto):-Number(monto);
    try{await onSave({financiadorId:financiador.id,fecha,montoAjuste:montoFinal,motivo:motivo.trim()});}
    catch(e){setErr(e.message);}finally{setSaving(false);}
  };
  return (
    <div>
      <div style={{background:C.paper,borderRadius:8,padding:"8px 12px",fontSize:13,color:C.inkMuted,marginBottom:14}}>
        Saldo actual <b style={{color:C.ink}}>{financiador.nombre}</b>: <b style={{color:C.dangerText}}>{fmt.money(financiador.saldo_deuda)}</b>
      </div>
      <Field label="Tipo de ajuste">
        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>setTipo("sumar")} style={{flex:1,padding:"9px",borderRadius:8,border:`1px solid ${tipo==="sumar"?C.danger:C.border}`,background:tipo==="sumar"?C.dangerLight:C.card,color:tipo==="sumar"?C.danger:C.inkMuted,fontWeight:600,fontSize:13,cursor:"pointer"}}>+ Aumentar deuda</button>
          <button onClick={()=>setTipo("restar")} style={{flex:1,padding:"9px",borderRadius:8,border:`1px solid ${tipo==="restar"?C.ok:C.border}`,background:tipo==="restar"?C.okLight:C.card,color:tipo==="restar"?C.ok:C.inkMuted,fontWeight:600,fontSize:13,cursor:"pointer"}}>− Reducir deuda</button>
        </div>
      </Field>
      <Field label="Monto ($)" required><input style={iMono} type="number" value={monto} onChange={e=>setMonto(e.target.value)} /></Field>
      <Field label="Fecha" required><input style={iStyle} type="date" value={fecha} onChange={e=>setFecha(e.target.value)} /></Field>
      <Field label="Motivo" required hint="Queda registrado en el historial de auditoría"><input style={iStyle} value={motivo} onChange={e=>setMotivo(e.target.value)} placeholder="ej: corrección de saldo histórico" /></Field>
      {err&&<div style={{background:C.dangerLight,color:C.dangerText,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:10,fontWeight:500}}>{err}</div>}
      <button onClick={handleSave} disabled={saving} style={btnP(saving?C.inkFaint:C.purple)}>{saving?"Guardando…":"✓ Aplicar ajuste"}</button>
    </div>
  );
}
