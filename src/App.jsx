import { validarRegistroFactura, tipoFacturaDeOC, camposFacturaExenta } from "./lib/tributario";
import { cargarClasificaciones, solicitarClasificacion, resolverClasificacion, anularSolicitud, heredarDeCotizacion, subirRespaldo, abrirRespaldo } from "./lib/clasificacionTributariaApi";
import { useState, useEffect, useRef, useMemo } from "react";
import { LoginScreen } from "./components/auth/LoginScreen";
import { RestablecerContrasena } from "./components/auth/RestablecerContrasena";
import { CuentaPorAutorizar } from "./components/auth/CuentaPorAutorizar";
import { RETORNO_RECUPERACION } from "./lib/retornoAuth";
import { FormIngresarCompra } from "./components/forms/FormIngresarCompra";
import { NuevaOCRapida } from "./components/forms/NuevaOCRapida";
import { FormCompraRapida } from "./components/forms/FormCompraRapida";
import { FormAbonoFinanciador, ocsPendientesFinanciador, repartirFIFO } from "./components/forms/FormAbonoFinanciador";
import { EliminarOCDefinitiva } from "./components/forms/EliminarOCDefinitiva";
import { registrarPagoFinanciador } from "./lib/pagosFinanciador";
import { cambiarFinanciamientoOC, deudaOC, editarCompraOC, editarPagoFinanciador, eliminarCompraOC, eliminarPagoFinanciador, esFondosPropios, registrarCompraOC } from "./lib/finanzas";
import { anioMesDe, liquidacionesPorCerrar } from "./lib/calculos";
import { exportarExcelRespaldo } from "./lib/exportacion";
import { anularPagoVendedor, esPagoDuplicado, prepararPagoVendedor, registrarPagoVendedor } from "./lib/pagosVendedor";
import { ImportarCartola } from "./components/forms/ImportarCartola";
import { FormSaldoBanco } from "./components/forms/FormSaldoBanco";
import { FormConfirmarEntrega, FormEmitirFactura, FormPagoCliente } from "./components/forms/FormulariosRapidos";
import { PanelCalendario } from "./components/panels/PanelCalendario";
import { PanelCompras } from "./components/panels/PanelCompras";
import { bloqueoOC, fijarProveedorToken } from "./lib/bloqueoOCUso";
import { PanelDashboard } from "./components/panels/PanelDashboard";
import { PanelFinanciamiento } from "./components/panels/PanelFinanciamiento";
import { PanelGastos } from "./components/panels/PanelGastos";
import { planGuardarIva, planPagoF29 } from "./lib/ivaUnificado";
import { PanelUsuarios } from "./components/panels/PanelUsuarios";
import { PanelVendedores } from "./components/panels/PanelVendedores";
import { Modal, Toast } from "./components/ui/Basicos";
import { PanelNotificaciones, calcularAlertas } from "./components/ui/Multiusuario";
import { SUPABASE_URL, crearNotificacion, del, delConfirmado, genId, hdrs, ins, leerPerfil, registrarCambio, sel, selOCs, selPerfiles, supaSignOut, upd, updRol, selUrlsLinks, leerUrlsLinks, cargarCorreosNuevos } from "./lib/supabase";
import { INTERVALO_CORREOS_MS, INTERVALO_MP_MS, INACTIVIDAD_MS, decidirRecargaAuto, sumarMotivo, componerOCs, cursorCorreos, debeRecargar, filtroIn, fotosPorOC, lineasSinUrl, mezclarCorreos, mezclarHistorial, mezclarOCs, ultimoHistorial } from "./lib/recargaParcial";
import { buscarOCPorCodigo, esCodigoMP, esErrorDuplicado, estadoMP, fechaOCEditable, mensajeDuplicado, normalizarCodigoOC, resultadoConsultaMP } from "./lib/ocs";
import { cambiosProducto } from "./lib/productosOC";
import { CLAVE_REVISION_AUTO, LIMITE_USO_DIARIO, PREFIJO_FOTO_MP, cambiosOCDesdeMP, claveFotoMP, elegirRevisionAutomatica, fotoMP, lineaVentaDesdeMP, mpCancelada, planProductosVenta, toca } from "./lib/mercadoPublico";
import { alimentarCatalogoDesdeOC } from "./lib/entidadesOC";
import { ContactosContext } from "./components/ficha/ContactosInstitucion";
import { AvisoVersionNueva } from "./components/ui/AvisoVersionNueva";
import { AvisoSesion } from "./components/auth/AvisoSesion";
import { iniciarSesion, fijarSesion, cerrarSesionLocal, suscribirSesion, estadoSesion, restanteMs } from "./lib/sesion";
import { avisosConciliacion } from "./lib/contactosInstitucionales";
import { rpcTransferirVendedor } from "./lib/supabase";
import { rpcConciliarContactosOC, rpcGuardarContacto, rpcResolverContacto, rpcContactoObsoleto, rpcResolverPropuesta, rpcFusionarContactos, rpcCorreoCobranza } from "./lib/supabase";
import { rpcAcciones, rpcCartola, rpcCerrarLiquidacion, rpcDecidirComision, rpcArchivarOC, rpcRestaurarOC, cargarCorreosBfk, rpcMarcarCorreo, rpcAsignarVendedor, rpcAsignarFinanciador } from "./lib/supabase";
import { contarCorreosAccion, desdeCorreos, reemplazarCorreo } from "./lib/correosBfk";
import { MODULO_CORREOS_BFK } from "./lib/modulos";
import { C, MONO, SANS, fmt } from "./lib/theme";
import { Ic } from "./components/ui/Iconos";
import { generarPdfPantallas } from "./lib/pdfPantallas";
import { PANTALLAS, PANTALLA_INICIAL, HUBS, pantallaDe, pantallaDesdeHash, hashDe, hashEsDe, puedeVer, entradasPara, pestanasDe, tituloDocumento } from "./lib/navegacion";
import { ModoTodoContext, Pestanas } from "./components/ui/Sistema";
import { PanelImpuestos } from "./components/panels/PanelImpuestos";
import { PanelBanco } from "./components/panels/PanelBanco";
import { PanelResumenFinanzas } from "./components/panels/PanelResumenFinanzas";
import { PanelCotizaciones } from "./components/panels/PanelCotizaciones";
import { PanelProyectos } from "./components/proyectos/PanelProyectos";
import { listarBorradores } from "./lib/borradoresCotizacion";
import { buscarCotizacionesDeOC, cargarCotizacionLectura, cotizacionesCandidatasOC, buscarCotizacionesTexto, vincularCotizacionOC } from "./lib/cotizacionesDatos";
import { etiquetaCategoria, etiquetaPrioridad, etiquetaEstado, etiquetaSeguimiento } from "./lib/seguimientos";
import { armarAcciones, mezclarAcciones, corteAcciones, alertasAccionesSinOC } from "./lib/acciones";
import { CentroAcciones } from "./components/acciones/CentroAcciones";
import { AccionesContext } from "./components/acciones/contexto";
import { idFilaCompra, idFilaDespacho, marcaPedido, filaProtegida, esEventoDePedido } from "./lib/compraCotizacion";
import { BarraInferior, BarraLateral, MenuMas, MenuNuevo, contarAlertas, useEsEscritorio } from "./components/ui/Navegacion";
// Ventas privadas (06/11/2026): línea VP fuera de Mercado Público (clientes, cotizaciones, órdenes de venta, EETT).
import { cargarVentasPrivadas, leerReembolsos, registrarReembolso, leerFinanciamientoPersona } from "./lib/ventasPrivadasDatos";
import { alertasVP, eventosAgendaVP } from "./lib/ventasPrivadas";
import { PanelClientes } from "./components/ventas/PanelClientes";
import { PanelCotizacionesPrivadas } from "./components/ventas/PanelCotizacionesPrivadas";
import { PanelOrdenesVenta } from "./components/ventas/PanelOrdenesVenta";
import { NuevaVentaPrivada } from "./components/ventas/NuevaVenta";
import { CanalFiltro } from "./components/ventas/Comunes";
import { ResumenVentasPrivadas, FinanzasPorCanal, AvisoAlertasVP } from "./components/ventas/ResumenCanales";
import { FinanciamientoVentasPrivadas } from "./components/ventas/Financiamiento";
import { ConfigVentasPrivadas } from "./components/ventas/ConfigVentasPrivadas";

import { hoyChile } from "./lib/fechaChile";
// Pantallas, grupos, direcciones (#/ruta) y permisos: una sola definición en lib/navegacion.js.
export const TABS=PANTALLAS.map(p=>({key:p.key,label:p.label,icon:<Ic n={p.icono}/>,adminOnly:!!p.adminOnly}));
const ANCHO_CONTENIDO=1040; // ancho máximo del contenido en escritorio

export default function App() {
  const [todo,setTodo]=useState(false); // vista de impresión de todas las pantallas
  const [ivaPeriodoInicial,setIvaPeriodoInicial]=useState(null); // {anio,mes} a abrir en Impuestos desde un enlace (p. ej. Vendedores)
  const [pdfEstado,setPdfEstado]=useState(null); // null | {fase:"generando",txt} | {fase:"listo",url,nombre} | {fase:"error",txt}
  const [session,setSession]=useState(null); const [perfil,setPerfil]=useState(null);
  // Seguridad 23/10/2026: solo una cuenta con perfil BFK (leído de la base) usa la aplicación. Sin perfil no se monta
  // ninguna pantalla ni se pide ningún dato: se muestra «Cuenta por autorizar». La app nunca crea perfiles.
  const [accesoEstado,setAccesoEstado]=useState(null); // null | "sin_perfil" | "aislada" | "error"
  const [accesoMensaje,setAccesoMensaje]=useState("");
  const perfilRef=useRef(null); perfilRef.current=perfil;
  const autorizado=!!(session&&perfil);
  const sesionRef=useRef(null); sesionRef.current=session; fijarProveedorToken(()=>sesionRef.current?.access_token||null); // token vigente para el ciclo de bloqueo de OC
  const [loadingApp,setLoadingApp]=useState(true);
  // Recuperación de contraseña: si la app se abrió desde el enlace del correo, se muestra primero esa pantalla.
  const [retornoRecuperacion,setRetornoRecuperacion]=useState(RETORNO_RECUPERACION);
  const [avisoLogin,setAvisoLogin]=useState(null); // {email, aviso} al volver al inicio de sesión
  // La pantalla inicial sale de la dirección (#/compras…) para que recargar o abrir un enlace mantenga la pantalla.
  const [tab,setTab]=useState(()=>pantallaDesdeHash(typeof window!=="undefined"?window.location.hash:"")||PANTALLA_INICIAL); const [filtroCompras,setFiltroCompras]=useState(null); const [ocFoco,setOcFoco]=useState(null); const [filtroAlertas,setFiltroAlertas]=useState({nivel:"todas",etapa:null}); const [volverA,setVolverA]=useState(null);
  // OCs ya consultadas a la API en esta sesión (para no reintentar en bucle)
  const intentadas=useRef(new Set());
  const revisionAutoHecha=useRef(false);
  const [eliminandoOC,setEliminandoOC]=useState(null); const [eliminacionesVersion,setEliminacionesVersion]=useState(0);   // eliminación definitiva (solo admin)
  const [accion,setAccion]=useState(null); const [abonoFinId,setAbonoFinId]=useState(null); const [busquedaCompras,setBusquedaCompras]=useState(null);
  const [menuMas,setMenuMas]=useState(false);
  const [reinicio,setReinicio]=useState(0);
  const [toast,setToast]=useState(null);
  const [exportando,setExportando]=useState(false);
  const [clasificaciones,setClasificaciones]=useState(null); const [cotizacionesClasificadas,setCotizacionesClasificadas]=useState([]); const [cotizacionesConOC,setCotizacionesConOC]=useState([]);   // fase 2 exentas
  const [ocs,setOcs]=useState([]); const [ocsArchivadas,setOcsArchivadas]=useState([]); const [financiadores,setFinanciadores]=useState([]); const [vendedores,setVendedores]=useState([]);
  const [categoriasGasto,setCategoriasGasto]=useState([]); const [gastos,setGastos]=useState([]); const [ivaMensual,setIvaMensual]=useState([]);
  const [pagosVendedor,setPagosVendedor]=useState([]);
  // Liquidaciones de comisiones cerradas y decisiones de administrador (15/11/2026); vacío si la migración no está instalada.
  const [cierres,setCierres]=useState({liquidaciones:[],decisiones:[]}); const [ajustesSaldo,setAjustesSaldo]=useState([]); const [perfiles,setPerfiles]=useState([]);
  const [contactos,setContactos]=useState([]);
  const [entidadesCatalogo,setEntidadesCatalogo]=useState([]);
  const [contactosInst,setContactosInst]=useState(null);   // contactos institucionales (null = migración no instalada)
  const [vinculosInst,setVinculosInst]=useState([]);
  const ciDisponible=useRef(false);   // se lee dentro de flujos que corren antes del re-render (sincronización al cargar)
  const [pagoFinSueltos,setPagoFinSueltos]=useState([]);
  const [difsHistoricas,setDifsHistoricas]=useState([]); // Fase 4B: diferencias históricas pendientes de aprobación (solo lectura)
  const [notificaciones,setNotificaciones]=useState([]);
  const [correosBfk,setCorreosBfk]=useState([]); // Fase Correos: correos del buzón de BFK como notificaciones (solo lectura)
  const [historialCambios,setHistorialCambios]=useState([]);
  // Centro de Acciones (17/11/2026): acciones SIN OC (las de una OC viven en oc.oc_seguimientos) y catálogo de categorías.
  // categoriasAcc=null → migración del 17/11/2026 no instalada: el Centro no se muestra y la ficha de OC funciona como antes.
  const [accionesSueltas,setAccionesSueltas]=useState([]); const [categoriasAcc,setCategoriasAcc]=useState(null); const [accionFoco,setAccionFoco]=useState(null);
  const accionesBD=useRef(false); const [recargandoAcc,setRecargandoAcc]=useState(false);
  const ctxAcciones=useMemo(()=>({categorias:categoriasAcc}),[categoriasAcc]);
  const [aportes,setAportes]=useState([]);
  const [porAceptar,setPorAceptar]=useState([]); // OCs enviadas y sin aceptar en MP
  const [aceptadasSinCargar,setAceptadasSinCargar]=useState([]); // OCs ya aceptadas en MP, pendientes de cargar
  const [codigoOcRapida,setCodigoOcRapida]=useState(""); // prefill al cargar desde el aviso
  const [ultimaCartola,setUltimaCartola]=useState(null);
  const [saldoBanco,setSaldoBanco]=useState(null);
  const [bancoMensual,setBancoMensual]=useState([]);
  // Ventas privadas: listas livianas (clientes, cotizaciones, ventas y márgenes visibles para el usuario). instalado=false si falta la migración.
  const [vp,setVp]=useState({instalado:false,clientes:[],cotizaciones:[],ventas:[],margenes:[],empresa:{},documentosHabilitados:false});
  const [vpFoco,setVpFoco]=useState(null);     // {tab,id}: abrir una cotización, venta o cliente desde Alertas, Agenda o Inicio
  const [vpNueva,setVpNueva]=useState(0);      // «+ Nuevo › Cotización privada»
  const [canal,setCanal]=useState("todos");    // filtro de canal compartido por Inicio, Alertas, Agenda y Finanzas
  // ── Consumo de Supabase, fase 1 (15/11/2026) ─────────────────────────────────────────────
  // La carga completa (≈ 2,69 MB) ya no se repite al renovar la sesión, en cada regreso a la pestaña (solo si pasaron
  // 15 min) ni tras cada guardado (se releen solo las OCs afectadas). Hay un botón «Actualizar datos».
  const ultimaCarga=useRef(0), ultimaVP=useRef(0);
  // Fase 2 del consumo (18/11/2026): freno de recargas automáticas (lib/recargaParcial.js, decidirRecargaAuto).
  const ultimaInteraccion=useRef(Date.now()), autoPendiente=useRef({todo:null,vp:false}), autoTimer=useRef(null), uidCargado=useRef(null), accFaltantes=useRef(new Set());            // hora de la última carga completa (app y ventas privadas)
  const cargaEnCurso=useRef(null), cargaPendiente=useRef(false), genCarga=useRef(0);
  const urlsExtensas=useRef({});                               // enlaces extensos de productos ya descargados {lineaId: url}
  const cierresInstalado=useRef(false);                        // migración de liquidaciones cerradas instalada
  const ciCargando=useRef(null);                               // carga a pedido de contactos institucionales en curso
  const [actualizadoEn,setActualizadoEn]=useState(null);
  const datosRef=useRef({}); datosRef.current={accionesSueltas,ocs,ocsArchivadas,financiadores,vendedores,ivaMensual,pagosVendedor,cierres,historialCambios,correosBfk,notificaciones,pagoFinSueltos,contactosInst,vinculosInst};
  const accionesRef=useRef({});                                // versión vigente de las funciones (para eventos registrados una vez)
  const consumo=useRef({completas:0,parciales:0,vp:0,correos:0,perfil:0,motivos:{},auto:{ya:0,esperar:0,diferir:0}});
  if(typeof window!=="undefined"){
    // Diagnóstico (solo lectura, los mismos datos que muestra la pantalla): pruebas de consumo y de equivalencia.
    window.__bfkConsumo=consumo.current;
    window.__bfkDatos=()=>({...datosRef.current});
    window.__bfkRecargaAuto=(m)=>accionesRef.current.recargaAuto?.(m||"prueba");   // pruebas del freno (fase 2 del consumo)
  }

  const showToast=(msg,type="success")=>{ setToast({msg,type}); setTimeout(()=>setToast(null),3000); };
  // Contactos institucionales: tras guardar o sincronizar una OC, la base compara sus correos con los de la institución
  // (por RUT validado). Nunca modifica la OC; si la migración no está instalada no hace nada. Devuelve avisos para el usuario.
  const conciliarContactos=async(token,ocId,origen,cargo)=>{
    if(!ciDisponible.current||!ocId) return "";
    try{ return avisosConciliacion(await rpcConciliarContactosOC(token,ocId,origen,cargo)).join(" "); }
    catch{ return ""; }
  };

  useEffect(()=>{ if(tab!=="compras") setBusquedaCompras(null); },[tab]);

  // ── Navegación (Fase 3) ─────────────────────────────────────────
  // Cada pantalla tiene su dirección (#/compras…): atrás/adelante del navegador o del
  // celular cambian de pantalla, y recargar deja al usuario donde estaba.
  const esEscritorio=useEsEscritorio();
  const modoHistorial=useRef("reemplazar"); // la primera pantalla reemplaza la entrada; las siguientes se agregan
  useEffect(()=>{
    const h=hashDe(tab);
    const actual=window.location.hash;
    // Al abrir, una dirección con datos (p. ej. "#access_token=…" de un correo de Supabase) no se toca.
    const conDatos=modoHistorial.current==="reemplazar"&&/[=&]/.test(actual);
    if(!hashEsDe(actual,tab)&&!conDatos){
      if(modoHistorial.current==="reemplazar") window.history.replaceState(window.history.state,"",h);
      else window.history.pushState(null,"",h);
    }
    modoHistorial.current="agregar";
    window.scrollTo(0,0); // cada pantalla empieza arriba
  },[tab]);
  useEffect(()=>{ document.title=session?tituloDocumento(tab):tituloDocumento(null); },[session,tab]);
  const estadoNav=useRef({}); estadoNav.current={tab,accion,menuMas};
  useEffect(()=>{
    const alNavegarAtras=()=>{
      const {tab:actual,accion:acc,menuMas:mm}=estadoNav.current;
      if(acc||mm){
        // Atrás con una ventana o el menú abiertos: se cierran y se queda en la misma pantalla.
        setAccion(null); setMenuMas(false); setCodigoOcRapida("");
        window.history.pushState(null,"",hashDe(actual));
        return;
      }
      const destino=pantallaDesdeHash(window.location.hash)||PANTALLA_INICIAL;
      // Dirección escrita a mano o desconocida: se corrige sin agregar otra entrada al historial.
      if(!hashEsDe(window.location.hash,destino)) window.history.replaceState(null,"",hashDe(destino));
      setFiltroCompras(null); setOcFoco(null); setVolverA(null);
      setTab(destino);
    };
    window.addEventListener("popstate",alNavegarAtras);
    return ()=>window.removeEventListener("popstate",alNavegarAtras);
  },[]);
  // Una pantalla solo de administración no se muestra a quien no es administrador (p. ej. un enlace #/administracion).
  useEffect(()=>{
    if(perfil&&!puedeVer(tab,perfil.rol==="admin")){ modoHistorial.current="reemplazar"; setTab(PANTALLA_INICIAL); }
  },[perfil,tab]);
  // Centro Finanzas: su acceso abre la última pestaña usada (o el Resumen si ya se está dentro).
  const ultimaFinanzas=useRef("finanzas");
  useEffect(()=>{ if(pantallaDe(tab)?.hub==="finanzas") ultimaFinanzas.current=tab; },[tab]);
  const irA=(t)=>{
    let destino=t;
    if(t==="finanzas"&&pantallaDe(tab)?.hub!=="finanzas") destino=ultimaFinanzas.current||"finanzas";
    if(destino===tab) setReinicio(n=>n+1); // tocar la pantalla actual vuelve a su vista inicial (p. ej. cierra la ficha abierta)
    setTab(destino); setFiltroCompras(null); setOcFoco(null); setVolverA(null); setMenuMas(false);
  };
  // Sesión (09/11/2026, lib/sesion.js): se renueva antes de vencer y al volver a la pestaña, una sola vez a la vez entre pestañas,
  // y cada pestaña adopta la vigente. Si la renovación es rechazada, se pide reingresar con la misma cuenta sin cerrar la pantalla.
  const [estadoSes,setEstadoSes]=useState({estado:"sin_sesion",motivo:""});
  useEffect(()=>{
    const quitar=suscribirSesion(({sesion,estado,motivo})=>{
      setEstadoSes({estado,motivo});
      if(estado==="vigente"&&sesion) setSession(prev=>(prev?.access_token===sesion.access_token?prev:sesion));
      if(estado==="cerrada"){   // otra pestaña cerró la sesión o ingresó con otra cuenta: los cambios quedan en este dispositivo
        const email=sesionRef.current?.user?.email||"";
        setSession(null); setPerfil(null); revisoBorradores.current=false;
        setAvisoLogin({email,aviso:motivo==="otra_cuenta"
          ?"Se ingresó con otra cuenta en otra pestaña de este navegador. Los cambios sin guardar de tu cuenta quedan en este dispositivo: vuelve a ingresar con ella para recuperarlos."
          :"La sesión se cerró en otra pestaña. Los cambios sin guardar quedan en este dispositivo: vuelve a ingresar con la misma cuenta para recuperarlos."});
      }
    });
    (async()=>{
      try{
        const s=await iniciarSesion();
        if(s){
          if(estadoSesion().estado==="vencida"&&restanteMs(s)<=0){   // la renovación fue rechazada y el token ya venció
            setAvisoLogin({email:s.user?.email||"",aviso:"Tu sesión venció. Vuelve a ingresar con la misma cuenta: los cambios sin guardar de este dispositivo se recuperan al entrar."});
            cerrarSesionLocal();
          } else { setSession(s); await aplicarAcceso(s); }
        }
      } catch{}
      setLoadingApp(false);
    })();
    return quitar;
  },[]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lee el perfil de la cuenta de la sesión. Sin perfil (o si no se pudo comprobar) la cuenta queda fuera de la app.
  // Antes la app creaba un perfil «usuario» (o «admin» si era la primera cuenta) a quien no lo tuviera: eliminado.
  async function aplicarAcceso(s){
    const r=await leerPerfil(s.access_token,s.user.id);
    if(r.estado==="ok"){ setPerfil(r.perfil); setAccesoEstado(null); setAccesoMensaje(""); return; }
    setPerfil(null);
    const aislada=String(s.user?.app_metadata?.bfk_tipo||"").trim();
    setAccesoEstado(r.estado==="error"?"error":aislada?"aislada":"sin_perfil"); setAccesoMensaje(r.mensaje||"");
  }
  const handleLogin=async(s0)=>{
    const s=fijarSesion(s0); setAvisoLogin(null);
    setSession(s); await aplicarAcceso(s);
  };
  const reintentarAcceso=async()=>{ const s=sesionRef.current; if(s) await aplicarAcceso(s); };
  const handleLogout=async()=>{ try{ await bloqueoOC.cerrar(); }catch{} try{ await supaSignOut(session.access_token); }catch{} setSession(null); setPerfil(null); setAccesoEstado(null); setAccesoMensaje(""); cerrarSesionLocal(); revisoBorradores.current=false; };

  // (La renovación periódica y al volver a la pestaña la hace lib/sesion.js; antes aquí: cada 45 min y en cada visibilidad.)

  // Si la pestaña se recargó o el sistema la cerró con una cotización sin guardar, al volver el MISMO usuario
  // se abre Cotizaciones, que restaura el borrador local (marcado como «recuperado», no guardado en BFK).
  const revisoBorradores=useRef(false);
  useEffect(()=>{
    const uid=autorizado?session?.user?.id:null; if(!uid||revisoBorradores.current) return;
    revisoBorradores.current=true;
    listarBorradores(uid).then(async l=>{
      if(l.length){ setTab("cotizaciones"); showToast("Se recuperaron cambios de cotización no guardados en este dispositivo (aún no están guardados en BFK)."); return; }
      // Cotizaciones privadas (mismo almacén, espacio «vp:»): el aviso indica dónde recuperarlos.
      const vp=await listarBorradores(`vp:${uid}`).catch(()=>[]);
      if(vp.length) showToast(`Hay cambios de cotizaciones privadas no guardados en este dispositivo (${vp.map(b=>b.titulo).filter(Boolean).slice(0,3).join(", ")}): ábrelas en «Cotizaciones privadas» para recuperarlos.`);
    }).catch(()=>{});
  },[autorizado,session?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reintenta una función asíncrona hasta 2 veces antes de rendirse.
  // Para datos críticos (OCs, perfiles) que no queremos dejar vacíos
  // solo porque Supabase tuvo un mal momento con tantas conexiones.
  const conReintento=async(fn)=>{
    try{ return await fn(); }
    catch(e){
      await new Promise(res=>setTimeout(res,1200));
      return await fn(); // si falla la segunda vez, el error sube tal cual
    }
  };

  // Ejecuta las consultas en grupos chicos en vez de las 21 a la vez:
  // disparar tantas conexiones simultáneas puede superar el límite del
  // plan de Supabase, y ahí fallan al azar las que no alcanzan a entrar.
  const enLotes=async(tareas,tamano=6)=>{
    const resultados=[];
    for(let i=0;i<tareas.length;i+=tamano){
      const lote=tareas.slice(i,i+tamano).map(fn=>fn());
      resultados.push(...await Promise.all(lote));
    }
    return resultados;
  };

  // ─── Contador de uso diario de Mercado Público ───────────────
  // Su API tiene un límite de 10.000 solicitudes por día por ticket.
  // Como el ticket vive del lado del servidor (no en el navegador),
  // la app no puede leer cuánto consumió — así que lleva su propia
  // cuenta estimada, sumando lo que ella misma dispara en cada acción.
  const [usoMP,setUsoMP]=useState(null); // {id,solicitudes}
  // Clave del contador diario de la API de Mercado Público: es el día UTC (así lo lleva el servidor); no es una fecha de formulario.
  const hoyISO=()=>new Date().toISOString().slice(0,10);

  const cargarUsoMP=async()=>{
    try{
      const r=await sel("mp_uso_diario",session.access_token,`&id=eq.${hoyISO()}`);
      setUsoMP((r||[])[0]||{id:hoyISO(),solicitudes:0});
    }catch{ /* si falla, simplemente no se muestra el contador */ }
  };

  const registrarUsoMP=async(cantidad)=>{
    if(!cantidad||!session) return;
    const t=session.access_token, dia=hoyISO();
    try{
      const actualizadas=await upd("mp_uso_diario",t,dia,
        {solicitudes:(usoMP?.id===dia?usoMP.solicitudes:0)+cantidad,actualizado_en:new Date().toISOString()}
      ).catch(()=>[]);
      if(Array.isArray(actualizadas)&&actualizadas.length){
        setUsoMP(actualizadas[0]);
      }else{
        const nueva=await ins("mp_uso_diario",t,{id:dia,solicitudes:cantidad}).catch(()=>null);
        if(nueva) setUsoMP(Array.isArray(nueva)?nueva[0]:nueva);
      }
    }catch{ /* que falle esto no debe frenar la acción real */ }
  };

  useEffect(()=>{ if(autorizado) cargarUsoMP(); },[autorizado,session?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Caché del último resultado bueno de Mercado Público ────────
  // Si la consulta de ahora falla, no se borra lo que ya se sabía —
  // se sigue mostrando lo último que sí funcionó, con la hora exacta,
  // para que "no aparece nada" nunca se confunda con "no hay nada".
  const [actMP,setActMP]=useState({porAceptar:null,aceptadas:null,canceladas:null});

  const guardarCacheMP=async(clave,datos)=>{
    if(!session) return;
    const t=session.access_token, iso=new Date().toISOString();
    try{
      const actualizadas=await upd("mp_cache_avisos",t,clave,{datos,actualizado_en:iso}).catch(()=>[]);
      if(!Array.isArray(actualizadas)||!actualizadas.length) await ins("mp_cache_avisos",t,{id:clave,datos,actualizado_en:iso}).catch(()=>{});
      setActMP(a=>({...a,[clave]:iso}));
    }catch{ /* si falla el guardado, el dato igual queda mostrado en esta sesión */ }
  };

  const cargarCacheMP=async()=>{
    try{
      const filas=await sel("mp_cache_avisos",session.access_token,"&id=in.(porAceptar,aceptadas,canceladas)").catch(()=>[]);
      const porId={}; for(const f of (filas||[])) porId[f.id]=f;
      if(porId.porAceptar){ setPorAceptar(porId.porAceptar.datos||[]); setActMP(a=>({...a,porAceptar:porId.porAceptar.actualizado_en})); }
      if(porId.aceptadas){ setAceptadasSinCargar(porId.aceptadas.datos||[]); setActMP(a=>({...a,aceptadas:porId.aceptadas.actualizado_en})); }
      if(porId.canceladas){ setCanceladasEnMP(porId.canceladas.datos||[]); setActMP(a=>({...a,canceladas:porId.canceladas.actualizado_en})); }
    }catch{ /* sin caché disponible, se parte vacío como antes */ }
  };

  useEffect(()=>{ if(autorizado) cargarCacheMP(); },[autorizado,session?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Antes de una acción pesada (cientos de solicitudes de una vez),
  // avisa si eso acercaría al límite diario de 10.000 de Mercado Público.
  const confirmarSiCercaDelLimite=(estimado)=>{
    const usado=usoMP?.solicitudes||0;
    if(usado+estimado>9000){
      return window.confirm(
        `Ya van ~${usado.toLocaleString("es-CL")} solicitudes hoy a Mercado Público.\n\n`+
        `Esto sumaría ~${estimado} más, acercándose al límite diario de 10.000 (después de eso, Mercado Público puede dejar de responder por el resto del día).\n\n`+
        `¿Continuar de todas formas?`
      );
    }
    return true;
  };

  const cerrarPagadas=async(t,datos)=>{
    const porCerrar=liquidacionesPorCerrar(datos); if(!porCerrar.length) return;
    let n=0; for(const d of porCerrar){ try{ const r=await rpcCerrarLiquidacion(t,d); if(r&&!r.ya_cerrada) n++; }catch(e){ console.warn("No se cerró la liquidación",d.vendedor_id,d.anio,d.mes,e?.message); } }
    if(n){ const [liq,dec]=await Promise.all([sel("comision_liquidaciones",t,",comision_liquidacion_ocs(*)").catch(()=>null),sel("comision_decisiones",t,"&order=decidido_en").catch(()=>null)]);
      if(liq) setCierres({liquidaciones:liq.map(l=>({...l,ocs:l.comision_liquidacion_ocs||[]})),decisiones:dec||[]}); }
  };
  // Decisión de un administrador sobre una comisión (ajuste por revisar u OC «Por revisar»), con motivo y respaldo.
  const handleDecidirComision=async(datos)=>{
    await rpcDecidirComision(session.access_token,datos);
    showToast("Decisión registrada con su motivo y respaldo"); await cargarTodo();
  };
  const cargarTodoCompleto=async()=>{
    const session=sesionRef.current;              // sesión vigente (la función puede venir de un evento registrado antes)
    if(!session||!perfilRef.current) return;   // sin perfil BFK no se pide ningún dato
    const t=session.access_token; const gen=++genCarga.current;
    try {
      const [ocsD,urlsD,finD,vendD,catD,gastD,ivaD,pagVD,ajuD,perfD,contD,entD,pagoFinSueltosD,notifD,histD,reclamosD,respD,pvD,aporD,cartD,sbD,bmD,difD,fotosD,correosD,segD,segHistD,tribD,tribCotD,ciD,ciOcD,cotOcD,cierreLiqD,cierreDecD,catAccD]=await enLotes([
        ()=>conReintento(()=>selOCs(t)),
        ()=>conReintento(()=>selUrlsLinks(t)),   // enlaces de largo normal (los extensos, al abrir su OC)
        ()=>sel("financiadores",t,"&order=nombre").catch(()=>[]),
        ()=>sel("vendedores",t,"&order=nombre").catch(()=>[]),
        ()=>sel("categorias_gasto",t,"&order=nombre").catch(()=>[]),
        ()=>sel("gastos_indirectos",t,"&order=fecha.desc").catch(()=>[]),
        ()=>sel("iva_mensual",t).catch(()=>[]),
        ()=>sel("pagos_vendedor",t).catch(()=>[]),
        ()=>sel("ajustes_saldo_financiador",t,"&order=creadoEn.desc").catch(()=>[]),
        ()=>conReintento(()=>selPerfiles(t)),
        ()=>sel("contactos_cobranza",t).catch(()=>[]),
        ()=>sel("entidades_catalogo",t).catch(()=>[]),
        ()=>sel("eventos_pago_financiamiento",t,"&oc_id=is.null").catch(()=>[]),
        ()=>sel("notificaciones",t,`&usuario_id=eq.${session.user.id}&order=creadoEn.desc&limit=50`).catch(()=>[]),
        ()=>sel("historial_cambios",t,"&order=creadoEn.desc&limit=200").catch(()=>[]),
        ()=>sel("oc_reclamos",t,"&order=fecha.desc").catch(()=>[]),
        ()=>sel("oc_responsables",t).catch(()=>[]),
        ()=>sel("eventos_postventa",t,"&order=creadoEn.desc").catch(()=>[]),
        ()=>sel("aportes_socios",t,"&order=fecha.desc").catch(()=>[]),
        ()=>sel("cartolas_importadas",t,"&order=fecha_hasta.desc&limit=1").catch(()=>[]),
        ()=>sel("saldo_banco",t,"&id=eq.actual").catch(()=>[]),
        ()=>sel("banco_mensual",t,"&order=id.desc&limit=24").catch(()=>[]),
        ()=>sel("fin_diferencias_historicas",t,"&estado=eq.pendiente").catch(()=>[]),
        ()=>sel("mp_cache_avisos",t,`&id=like.${PREFIJO_FOTO_MP}*`).catch(()=>[]),
        ()=>MODULO_CORREOS_BFK?cargarCorreosBfk(t,desdeCorreos()).catch(()=>[]):Promise.resolve([]),   // módulo de correos retirado (lib/modulos.js): no se consulta
        ()=>sel("oc_seguimientos",t,"&order=creado_en.desc").catch(()=>[]),   // Seguimiento especial (15/10/2026)
        ()=>sel("historial_cambios",t,"&campo=like.seguimiento%3A*&order=creadoEn.desc&limit=2000").catch(()=>[]),   // su bitácora (avances y cambios)
        ()=>cargarClasificaciones(t).catch(()=>null),   // Fase 2 exentas: historial de clasificación tributaria (null = migración no instalada)
        ()=>sel("cotizaciones",t,"&estado=eq.adjudicada&tratamiento_iva=not.is.null&limit=500").catch(()=>[]),   // cotizaciones adjudicadas ya clasificadas (para heredar a la OC)
        // Contactos institucionales: se descargan cuando se necesitan (ficha de OC, correos, catálogo). Aquí solo se comprueba
        // que el módulo esté instalado, salvo que ya se hayan descargado (entonces se actualizan como antes).
        ()=>datosRef.current.contactosInst!==null?sel("contactos_institucionales",t,"&order=rut_clave").catch(()=>null):sel("contactos_institucionales",t,"&select=id&limit=1").catch(()=>null),
        ()=>datosRef.current.contactosInst!==null?sel("contactos_institucionales_oc",t).catch(()=>[]):Promise.resolve(null),
        ()=>sel("cotizaciones",t,"&estado=eq.adjudicada&oc_codigo=not.is.null&limit=1000").catch(()=>[]),   // vendedor responsable de la cotización adjudicada → OC
        ()=>sel("comision_liquidaciones",t,",comision_liquidacion_ocs(*)").catch(()=>[]),   // liquidaciones cerradas (15/11/2026)
        ()=>sel("comision_decisiones",t,"&order=decidido_en").catch(()=>[]),
        ()=>sel("acciones_categorias",t,"&order=orden").catch(()=>null),   // Centro de Acciones (null = migración no instalada)
      ]);
      if(gen!==genCarga.current) return;   // llegó otra carga más nueva mientras tanto
      // Fase 4C: foto de Mercado Público (caché: neto, IVA, estado, aceptación, recepción e ítems) en oc.mp.
      // Armado común con la recarga parcial (lib/recargaParcial.js): mismos datos para los cálculos.
      const fotos=fotosPorOC(fotosD,PREFIJO_FOTO_MP);
      const ocsConReclamos=componerOCs(ocsD,{reclamos:reclamosD,responsables:respD,postventa:pvD,seguimientos:segD,bitacora:segHistD,fotos,urls:urlsD,urlsExtensas:urlsExtensas.current});
      setOcs(ocsConReclamos.filter(o=>!o.archivada)); setOcsArchivadas(ocsConReclamos.filter(o=>o.archivada));
      // Acciones sin OC (misma tabla y misma bitácora que las de la OC).
      accionesBD.current=Array.isArray(catAccD); setCategoriasAcc(Array.isArray(catAccD)?catAccD:null);
      setAccionesSueltas(componerOCs([{id:"__sin_oc__"}],{seguimientos:(segD||[]).filter(s=>!s.oc_id).map(s=>({...s,oc_id:"__sin_oc__"})),bitacora:segHistD})[0].oc_seguimientos.map(s=>({...s,oc_id:null}))); setFinanciadores(finD); setVendedores(vendD); setCategoriasGasto(catD);
      setGastos(gastD); setIvaMensual(ivaD); setPagosVendedor(pagVD); setAjustesSaldo(ajuD); setPerfiles(perfD);
      const cierresD={liquidaciones:(cierreLiqD||[]).map(l=>({...l,ocs:l.comision_liquidacion_ocs||[]})),decisiones:cierreDecD||[]};
      setCierres(cierresD); cierresInstalado.current=Array.isArray(cierreLiqD);
      // Desde noviembre 2026: cada mes terminado que quedó pagado completo (manual o cartola) se cierra con su cálculo de ese
      // momento. Idempotente en la base; si la migración no está instalada no se hace nada.
      if(Array.isArray(cierreLiqD)) cerrarPagadas(t,{vendedores:vendD,ocs:ocsD.filter(o=>!o.archivada),ivaMensual:ivaD,pagosVendedor:pagVD,cierres:cierresD});
      // Seguridad 23/10/2026: el perfil propio se relee en cada carga. Si cambió el rol se actualiza; si ya no aparece
      // (cuenta desautorizada) se confirma contra la base y, sin perfil, la cuenta sale de la aplicación.
      { const propio=(perfD||[]).find(x=>x.id===session.user.id);
        if(propio){ const ant=perfilRef.current; if(!ant||ant.rol!==propio.rol||ant.nombre!==propio.nombre||ant.vendedor_id!==propio.vendedor_id) setPerfil(propio); }
        else await aplicarAcceso(session); }
      setContactos(contD); setEntidadesCatalogo(entD); setPagoFinSueltos(pagoFinSueltosD);
      setCotizacionesConOC(Array.isArray(cotOcD)?cotOcD:[]); ciDisponible.current=Array.isArray(ciD); if(Array.isArray(ciOcD)){ setContactosInst(Array.isArray(ciD)?ciD:null); setVinculosInst(ciOcD); }
      setClasificaciones(Array.isArray(tribD)?tribD:null); setCotizacionesClasificadas(Array.isArray(tribCotD)?tribCotD:[]); setNotificaciones(notifD); setHistorialCambios(histD); setAportes(aporD); setUltimaCartola((cartD||[])[0]||null); setSaldoBanco((sbD||[])[0]||null); setBancoMensual(bmD||[]); setDifsHistoricas(difD||[]); setCorreosBfk(correosD||[]);
      ultimaCarga.current=Date.now(); setActualizadoEn(new Date()); consumo.current.completas++;

      // Reintentar completar las OCs que se guardaron antes de ser aceptadas
      const ocsActivasCarga=ocsConReclamos.filter(o=>!o.archivada);
      const faltanDatos=ocsActivasCarga.some(o=>esCodigoMP(o.numero_oc)&&!o.no_en_mp&&(o.sync_pendiente||!o.rut_cliente||!o.fecha_emision_mp||String(o.cliente||"").toUpperCase().includes("POR COMPLETAR")));
      if(faltanDatos){
        sincronizarPendientes(ocsActivasCarga).then(n=>{
          if(n>0){ showToast(`${n} OC${n>1?"s":""} completada${n>1?"s":""} desde Mercado Público`); cargarTodo("mp_completadas"); }
        }).catch(()=>{});
      } else if(!revisionAutoHecha.current){
        // Fase 4C: revisión automática y prudente del estado en Mercado Público (una vez por sesión,
        // y como mucho cada 6 horas entre todos los usuarios; ver lib/mercadoPublico.js).
        revisionAutoHecha.current=true;
        revisionAutomaticaMP(ocsActivasCarga,fotos).catch(()=>{});
      }
    } catch(e){ showToast(e.message,"error"); }
  };
  const ocDeComentario=(id)=>[...ocs,...ocsArchivadas].find(o=>(o.oc_comentarios||[]).some(c=>c.id===id))?.id||null;
  const ocDeReclamo=(id)=>[...ocs,...ocsArchivadas].find(o=>(o.oc_reclamos||[]).some(r=>r.id===id))?.id||null;
  // Motivo de cada recarga completa pedida (diagnóstico: window.__bfkConsumo.motivos y, por día, localStorage «bfk_recargas»).
  const registrarMotivo=(m)=>{
    consumo.current.motivos[m]=(consumo.current.motivos[m]||0)+1;
    try{ const hoy=new Date().toISOString().slice(0,10); const prev=JSON.parse(localStorage.getItem("bfk_recargas")||"null"); localStorage.setItem("bfk_recargas",JSON.stringify(sumarMotivo(prev,m,hoy))); }catch{ /* sin almacenamiento: solo en memoria */ }
  };
  // Recarga completa AUTOMÁTICA (no pedida por la persona): como mucho una por minuto, nunca con la pestaña oculta ni con
  // la app sin uso por 30 min (queda pendiente y se hace UNA al volver a usarla). que: "todo" | "vp".
  const recargaAuto=(motivo,que="todo")=>{
    if(que==="todo"&&cargaEnCurso.current) return cargaEnCurso.current;   // ya hay una completa en curso: trae lo último
    const d=decidirRecargaAuto({visible:document.visibilityState==="visible",ultimaInteraccion:ultimaInteraccion.current,ultimaCompleta:que==="vp"?ultimaVP.current:ultimaCarga.current});
    consumo.current.auto[d.accion]=(consumo.current.auto[d.accion]||0)+1;
    if(d.accion==="ya") return que==="vp"?accionesRef.current.cargarVP():accionesRef.current.cargarTodo(motivo);
    if(que==="vp"){ autoPendiente.current.vp=true; } else { autoPendiente.current.todo=motivo; }
    if(d.accion==="esperar"&&!autoTimer.current) autoTimer.current=setTimeout(()=>{ autoTimer.current=null; accionesRef.current.vaciarAuto(); },d.ms+50);
    return Promise.resolve();
  };
  // Hace lo que quedó pendiente (una vez cada cosa), volviendo a pasar por el freno.
  const vaciarAuto=()=>{
    const {todo,vp}=autoPendiente.current; autoPendiente.current={todo:null,vp:false};
    if(todo) recargaAuto(todo.endsWith("_diferida")?todo:`${todo}_diferida`,"todo");
    if(vp) recargaAuto("vp","vp");
  };
  // Una sola carga completa a la vez: si se pide otra mientras corre, se hace UNA más al terminar (trae lo último).
  const cargarTodo=(motivo="guardado")=>{
    registrarMotivo(typeof motivo==="string"?motivo:"guardado");
    if(cargaEnCurso.current){ cargaPendiente.current=true; return cargaEnCurso.current; }
    const p=(async()=>{ try{ do{ cargaPendiente.current=false; await accionesRef.current.cargarTodoCompleto(); }while(cargaPendiente.current); } finally{ cargaEnCurso.current=null; } })();
    cargaEnCurso.current=p; return p;
  };
  // Recarga PARCIAL tras un guardado: relee solo las OCs indicadas (con todo lo que la carga completa les agrega) y lo
  // que la base recalcula por esos cambios (deuda de financiadores), más notificaciones e historial nuevo.
  // opciones: pagoFinSueltos (pagos a financiador sin OC), dinero (cartola y saldo bancario), contactos (si ya se descargaron).
  // Si algo no se puede leer, o hay una carga completa en curso, se hace la carga completa (nunca se queda a medias).
  const refrescarOCs=async(ids,op={})=>{
    const s=sesionRef.current; if(!s||!perfilRef.current) return;
    const lista=[...new Set((ids||[]).filter(Boolean))];
    if(!lista.length||cargaEnCurso.current) return cargarTodo();
    const t=s.access_token, gen=genCarga.current, fOC=filtroIn("oc_id",lista), fId=filtroIn("id",lista);
    try{
      const nulo=Promise.resolve(null);
      const [ocsD,urlsD,recD,respD,pvD,segD,fotosD,finD,notifD,histD,sueltosD,cartD,sbD,bmD]=await Promise.all([
        conReintento(()=>selOCs(t,fId)),
        conReintento(()=>selUrlsLinks(t,fOC)),
        sel("oc_reclamos",t,`${fOC}&order=fecha.desc`),
        sel("oc_responsables",t,fOC),
        sel("eventos_postventa",t,`${fOC}&order=creadoEn.desc`),
        sel("oc_seguimientos",t,`${fOC}&order=creado_en.desc`),
        sel("mp_cache_avisos",t,filtroIn("id",lista.map(claveFotoMP))),
        sel("financiadores",t,"&order=nombre"),
        sel("notificaciones",t,`&usuario_id=eq.${s.user.id}&order=creadoEn.desc&limit=50`),
        sel("historial_cambios",t,`&creadoEn=gte.${encodeURIComponent(ultimoHistorial(datosRef.current.historialCambios)||"1970-01-01T00:00:00Z")}&order=creadoEn.desc&limit=200`),
        op.pagoFinSueltos?sel("eventos_pago_financiamiento",t,"&oc_id=is.null"):nulo,
        op.dinero?sel("cartolas_importadas",t,"&order=fecha_hasta.desc&limit=1"):nulo,
        op.dinero?sel("saldo_banco",t,"&id=eq.actual"):nulo,
        op.dinero?sel("banco_mensual",t,"&order=id.desc&limit=24"):nulo,
      ]);
      const fSeg=filtroIn("campo",(segD||[]).map(x=>`seguimiento:${x.id}`));
      const bitD=fSeg?await sel("historial_cambios",t,`${fSeg}&order=creadoEn.desc&limit=2000`):[];
      if(gen!==genCarga.current||cargaEnCurso.current) return cargarTodo();   // hubo una carga completa entre medio
      const nuevas=componerOCs(ocsD,{reclamos:recD,responsables:respD,postventa:pvD,seguimientos:segD,bitacora:bitD,fotos:fotosPorOC(fotosD,PREFIJO_FOTO_MP),urls:urlsD,urlsExtensas:urlsExtensas.current});
      setOcs(prev=>mezclarOCs({activas:prev,archivadas:[]},nuevas,lista).activas);
      setOcsArchivadas(prev=>mezclarOCs({activas:[],archivadas:prev},nuevas,lista).archivadas);
      setFinanciadores(finD); setNotificaciones(notifD); setHistorialCambios(prev=>mezclarHistorial(prev,histD));
      if(sueltosD) setPagoFinSueltos(sueltosD);
      if(op.dinero){ setUltimaCartola((cartD||[])[0]||null); setSaldoBanco((sbD||[])[0]||null); setBancoMensual(bmD||[]); }
      if(op.contactos&&datosRef.current.contactosInst!==null) await recargarContactos();
      consumo.current.parciales++;
      // Igual que tras la carga completa: un mes de comisiones que quedó pagado completo se cierra (idempotente en la base).
      if(cierresInstalado.current){ const d=datosRef.current;
        cerrarPagadas(t,{vendedores:d.vendedores,ocs:mezclarOCs({activas:d.ocs,archivadas:[]},nuevas,lista).activas,ivaMensual:d.ivaMensual,pagosVendedor:d.pagosVendedor,cierres:d.cierres}); }
    }catch(e){ return cargarTodo(); }
  };
  // Al abrir una OC: se relee (lo último de otros usuarios), se descargan sus enlaces extensos y los contactos institucionales.
  const alAbrirOC=async(ocId)=>{
    if(!ocId) return;
    asegurarContactos();
    await refrescarOCs([ocId]);
    await completarUrlsExtensas(ocId);
  };
  // Enlaces extensos de productos de una OC (no vienen en la carga general): se piden la primera vez que se abre la OC.
  const completarUrlsExtensas=async(ocId)=>{
    const oc=[...datosRef.current.ocs,...datosRef.current.ocsArchivadas].find(o=>o.id===ocId);
    const faltan=lineasSinUrl(oc?[oc]:[]).filter(id=>!Object.prototype.hasOwnProperty.call(urlsExtensas.current,id));
    if(faltan.length){
      try{ const filas=await leerUrlsLinks(sesionRef.current?.access_token,faltan); for(const f of filas||[]) urlsExtensas.current[f.id]=f.url; }
      catch{ return; }   // el enlace queda sin mostrar y la línea no deja editar su enlace hasta tenerlo (PanelCompras)
    }
    const aplicar=(lista)=>{ let cambio=false; const r=lista.map(o=>{ if(o.id!==ocId) return o;
      const ls=(o.oc_productos_link||[]).map(l=>l.url===undefined&&Object.prototype.hasOwnProperty.call(urlsExtensas.current,l.id)?(cambio=true,{...l,url:urlsExtensas.current[l.id]}):l);
      return cambio?{...o,oc_productos_link:ls}:o; }); return cambio?r:lista; };
    setOcs(aplicar); setOcsArchivadas(aplicar);
  };
  // Al renovar el token (misma cuenta) NO se recarga todo: solo se confirma el perfil (rol y autorización).
  const tokenPrevio=useRef(null), uidPrevio=useRef(null);
  const verificarPermisos=async()=>{
    const s=sesionRef.current; if(!s) return;
    const r=await leerPerfil(s.access_token,s.user.id); consumo.current.perfil++;
    if(r.estado==="ok"){ const ant=perfilRef.current;
      if(!ant||ant.rol!==r.perfil.rol||ant.nombre!==r.perfil.nombre||ant.vendedor_id!==r.perfil.vendedor_id){ setPerfil(r.perfil); if(ant&&ant.rol!==r.perfil.rol) cargarTodo("cambio_rol"); } }
    else if(r.estado==="sin_perfil") await aplicarAcceso(s);   // cuenta desautorizada: sale de la aplicación (como antes)
  };
  useEffect(()=>{
    const tok=session?.access_token||null, uid=session?.user?.id||null;
    if(autorizado&&tok&&tokenPrevio.current&&tokenPrevio.current!==tok&&uidPrevio.current===uid) verificarPermisos();
    tokenPrevio.current=tok; uidPrevio.current=uid;
  },[autorizado,session?.access_token]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ingreso: carga completa. Si la MISMA cuenta vuelve a quedar autorizada con los datos ya cargados (p. ej. tras una
  // renovación de sesión o una pérdida de conexión), es automática: pasa por el freno (antes recargaba todo cada vez).
  useEffect(()=>{
    if(!autorizado) return;
    const uid=session?.user?.id;
    if(ultimaCarga.current&&uidCargado.current===uid) recargaAuto("reautorizacion"); else cargarTodo("ingreso");
    uidCargado.current=uid;
  },[autorizado,session?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ventas privadas: carga independiente (si falla, Mercado Público sigue igual).
  const cargarVP=async()=>{
    const t=sesionRef.current?.access_token; if(!t||!perfilRef.current) return;
    try{ const r=await cargarVentasPrivadas(t); setVp(r); ultimaVP.current=Date.now(); consumo.current.vp++; }catch(e){ showToast(`Ventas privadas: ${e.message}`,"error"); }
  };
  useEffect(()=>{ if(!autorizado) return; if(ultimaVP.current&&uidCargado.current===session?.user?.id) recargaAuto("vp","vp"); else cargarVP(); },[autorizado,session?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const abrirVP=(t,id)=>{ setMenuMas(false); setVpFoco({tab:t,id}); setTab(t); };
  // Correos de BFK: cada 5 minutos, con la app visible, se piden SOLO los nuevos o gestionados desde lo último que se tiene
  // (antes se volvían a bajar los últimos 30 días completos). La sincronización con Gmail corre aparte, cada hora.
  const correosNuevos=async()=>{
    const t=sesionRef.current?.access_token; if(!MODULO_CORREOS_BFK||!t||!perfilRef.current||cargaEnCurso.current) return;
    const filas=await cargarCorreosNuevos(t,cursorCorreos(datosRef.current.correosBfk)).catch(()=>null); consumo.current.correos++;
    if(Array.isArray(filas)&&filas.length) setCorreosBfk(prev=>mezclarCorreos(prev,filas,desdeCorreos()));
  };
  useEffect(()=>{
    if(!autorizado||!MODULO_CORREOS_BFK) return;   // módulo de correos retirado: sin consulta periódica
    const id=setInterval(()=>{ if(document.visibilityState==="visible") accionesRef.current.correosNuevos(); },INTERVALO_CORREOS_MS);
    return()=>clearInterval(id);
  },[autorizado,session?.user?.id]);

  // Al volver a la pestaña o a la app: recarga completa solo si pasaron 15 minutos desde la última (antes, siempre);
  // si no, solo se confirma el perfil propio (rol y autorización).
  useEffect(()=>{
    if(!autorizado) return;
    const handleVisible=()=>{
      if(document.visibilityState!=="visible") return;
      // Antes de 15 min no se recarga, pero SÍ se confirma el perfil (≈ 0,3 kB): una cuenta desautorizada sale al volver (como antes).
      // Pasados 15 min: recarga automática (con freno: si nadie usa la app, p. ej. un equipo que despierta solo, espera al
      // primer toque). El perfil se confirma SIEMPRE al volver (una cuenta desautorizada sale como antes).
      accionesRef.current.verificarPermisos();
      if(autoPendiente.current.todo||autoPendiente.current.vp) accionesRef.current.vaciarAuto();
      if(debeRecargar(ultimaCarga.current)) accionesRef.current.recargaAuto("regreso"); else accionesRef.current.sincronizarAcciones?.();
      if(debeRecargar(ultimaVP.current)) accionesRef.current.recargaAuto("vp","vp");
    };
    document.addEventListener("visibilitychange",handleVisible);
    return()=>document.removeEventListener("visibilitychange",handleVisible);
  },[autorizado,session?.user?.id]);
  // Mercado Público según su programación, sin depender de las recargas completas (consumo, fase 1): cada 30 minutos con la
  // app visible se completan las OCs pendientes de datos (las no intentadas en esta sesión, como siempre) o se hace la revisión
  // automática, que conserva su marca compartida (como mucho cada 6 horas entre todos los usuarios) y el tope diario.
  const tareaMP=()=>{
    if(cargaEnCurso.current||!perfilRef.current) return;
    const activas=(datosRef.current.ocs||[]).filter(o=>!o.archivada); if(!activas.length) return;
    const faltan=activas.some(o=>esCodigoMP(o.numero_oc)&&!o.no_en_mp&&(o.sync_pendiente||!o.rut_cliente||!o.fecha_emision_mp||String(o.cliente||"").toUpperCase().includes("POR COMPLETAR")));
    if(faltan) sincronizarPendientes(activas).then(n=>{ if(n>0){ showToast(`${n} OC${n>1?"s":""} completada${n>1?"s":""} desde Mercado Público`); cargarTodo("mp_completadas"); } }).catch(()=>{});
    else revisionAutomaticaMP(activas,Object.fromEntries(activas.filter(o=>o.mp).map(o=>[o.id,o.mp]))).catch(()=>{});
  };
  useEffect(()=>{
    if(!autorizado) return;
    const id=setInterval(()=>{ if(document.visibilityState==="visible") accionesRef.current.tareaMP(); },INTERVALO_MP_MS);
    return()=>clearInterval(id);
  },[autorizado,session?.user?.id]);
  // «Actualizar datos» (menú): recarga completa a pedido.
  const actualizarAhora=async()=>{ setMenuMas(false); await Promise.all([cargarTodo("actualizar"),cargarVP()]); showToast("Datos actualizados"); };
  accionesRef.current={cargarTodo,cargarTodoCompleto,cargarVP,correosNuevos,verificarPermisos,tareaMP,recargaAuto,vaciarAuto};
  // Uso real de la app (toque, clic, tecla, rueda): marca la actividad y hace lo que quedó pendiente por el freno.
  useEffect(()=>{
    if(!autorizado) return;
    const alUsar=()=>{ const antes=ultimaInteraccion.current; ultimaInteraccion.current=Date.now();
      if((autoPendiente.current.todo||autoPendiente.current.vp)&&Date.now()-antes>1000) accionesRef.current.vaciarAuto(); };
    const ev=["pointerdown","keydown","touchstart","wheel"]; ev.forEach(e=>window.addEventListener(e,alUsar,{passive:true,capture:true}));
    return()=>ev.forEach(e=>window.removeEventListener(e,alUsar,{capture:true}));
  },[autorizado]);
  // Centro de Acciones: con la app visible, cada 2 minutos se piden SOLO las acciones y registros de historial nuevos o
  // modificados desde lo último que se tiene (normalmente una respuesta vacía). Así lo que registra otro usuario aparece
  // sin recargar todo.
  useEffect(()=>{
    if(!autorizado) return;
    const id=setInterval(()=>{ if(document.visibilityState==="visible"&&Date.now()-ultimaInteraccion.current<=INACTIVIDAD_MS) accionesRef.current.sincronizarAcciones?.(); },120000);   // sin uso por 30 min: no se consulta (fase 2 del consumo)
    return()=>clearInterval(id);
  },[autorizado,session?.user?.id]);


  // ─── HANDLERS ─────────────────────────────────
  const handleIngresarCompra=async(data)=>{
    const t=session.access_token; let ocId=data.ocId;
    // Venta propia solo si hay vendedor (misma regla de deuda que la compra rápida: no suma deuda al financiador).
    const ventaPropiaNueva=!!(data.esNueva&&data.vendedorId&&data.ventaPropia);
    if(data.esNueva){
      // Código repetido: misma clave normalizada que el índice único de la base, entre activas y archivadas.
      const dup=buscarDuplicadoOC(data.numNueva);
      if(dup) throw new Error(mensajeDuplicado(dup));
      let nOc;
      try{
        nOc=await ins("ordenes_compra_v2",t,{id:genId("ocv2"),numero_oc:data.numNueva,cliente:data.cliente,rut_cliente:data.rutCliente||"",correo_cliente:data.correo||"",entidad:data.entidad||"",comuna:data.comuna||"",contacto:data.contacto||"",vendedor_id:data.vendedorId||null,es_venta_propia:ventaPropiaNueva,fecha_emision_mp:data.fechaOC||null,financiador_id:data.financiadorId,monto_total:data.montoVenta,creado_por:session.user.id});
      }catch(e){
        if(esErrorDuplicado(e)) throw new Error(`La OC ${data.numNueva} ya existe en la base (otra persona pudo cargarla recién). Búsquela en Compras.`);
        throw e;
      }
      ocId=(Array.isArray(nOc)?nOc[0]:nOc).id;
      await registrarCambio(t,{ocId,ocNumero:data.numNueva,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
        accion:"OC creada (ingreso manual)",campo:"numero_oc",valorNuevo:data.numNueva});
      if(data.productos?.length){
        // 15/10/2026: el origen se indica SIEMPRE (la columna toma «compra» por defecto). Cada producto de una OC
        // ingresada a mano queda como lo VENDIDO (origen venta, con su precio de venta) y como lo COMPRADO
        // (origen compra, con su precio de compra y el enlace del proveedor). Los montos de la compra siguen
        // viniendo del evento de compra, no de estas líneas.
        const n=data.productos.length;
        for(let i=0;i<n;i++){
          const p=data.productos[i]; const cant=Number(p.cantidad)||1;
          await ins("oc_productos_link",t,{id:genId("lnk"),oc_id:ocId,descripcion:p.descripcion,url:"sin-link",orden:i,origen:"venta",
            cantidad:cant,precio_compra:null,precio_venta:Math.round((Number(p.precioVenta)||0)*cant)||null,creado_por:session.user.id});
          await ins("oc_productos_link",t,{id:genId("lnk"),oc_id:ocId,descripcion:p.descripcion,url:p.url||"sin-link",orden:n+i,origen:"compra",
            cantidad:cant,precio_compra:Math.round((Number(p.precioCompra)||0)*cant)||null,precio_venta:null,creado_por:session.user.id});
        }
      }
      if(data.rutCliente?.trim()){
        try{
          await alimentarCatalogoDesdeOC({catalogo:entidadesCatalogo,token:t,usuarioId:session.user.id,rut:data.rutCliente,
            datos:{nombre_entidad:data.entidad||data.cliente||"",comuna:data.comuna||"",contacto:data.contacto||"",correo:data.correo||""}});
        }catch{}
        const avisoCI=await conciliarContactos(t,ocId,"oc");
        if(avisoCI) setTimeout(()=>showToast(avisoCI,"error"),3200);
      }
    } else {
      // OC existente: el monto adjudicado (monto_total) y los datos del cliente NO se
      // modifican. Se agregan los productos (desglose) y el registro de la compra se
      // delega en handleCompraRapida, para que haya una sola lógica: evento de compra,
      // costo, financiador, saldo del financiador e historial "Compra registrada".
      // Lo comprado se guarda como productos «compra» (14/10/2026): nunca como líneas de venta, para no duplicar
      // lo vendido ni tocar su información original (que viene de Mercado Público). Sin precio de venta.
      if(data.productos?.length){
        const existentes=(ocs.find(o=>o.id===ocId)?.oc_productos_link||[]).length;
        for(let i=0;i<data.productos.length;i++){
          const p=data.productos[i];
          await ins("oc_productos_link",t,{id:genId("lnk"),oc_id:ocId,descripcion:p.descripcion,url:p.url||"sin-link",orden:existentes+i,
            origen:"compra",cantidad:p.cantidad||null,precio_compra:Math.round((Number(p.precioCompra)||0)*(Number(p.cantidad)||1))||null,precio_venta:null,creado_por:session.user.id});
        }
      }
      await handleCompraRapida({ocId,costoCompra:data.costoCompra,fecha:data.fecha,fechaEst:data.fechaEst,financiadorId:data.financiadorId,proveedor:data.proveedor});
      return;
    }
    // Compra (Fase 4B): una sola operación en la base; el costo de la OC y la deuda los calcula la base.
    // Si fallara, la OC queda creada sin compra (sin deuda) y la compra se puede registrar después.
    try{
      await registrarCompraOC(t,{ocId,fecha:data.fecha,costo:data.costoCompra,financiadorId:data.financiadorId,
        proveedor:data.proveedor,fechaEntregaEstimada:data.fechaEst,montoVenta:data.montoVenta});
    }catch(e){
      showToast(`OC creada, pero la compra no se registró: ${e.message}`,"error"); setAccion(null); await cargarTodo(); return;
    }
    showToast("OC creada correctamente"); setAccion(null); await cargarTodo();
  };
  // ─── SEGUIMIENTO ESPECIAL (15/10/2026) y CENTRO DE ACCIONES (17/11/2026) ───────────
  // Tabla oc_seguimientos (la base fija autor y fechas, exige solución para resolver y protege lo resuelto). Desde el
  // 17/11/2026 la base también escribe el historial de cada cambio (con fecha y usuario) y avisa al responsable asignado;
  // la app solo agrega los comentarios/avances. Si esa migración no está instalada se registra como antes (desde la app).
  // El sobrecosto estimado es solo informativo: no toca compras, costos, utilidad ni deuda. Resolver una acción no cambia la OC.
  const sincronizarAcciones=async()=>{
    const s=sesionRef.current; if(!s||!perfilRef.current||!accionesBD.current||cargaEnCurso.current) return false;
    const d=datosRef.current; const corte=corteAcciones(d.ocs,d.accionesSueltas);
    const c=encodeURIComponent(corte||"1970-01-01T00:00:00Z");
    try{
      const [filas,bit]=await Promise.all([
        sel("oc_seguimientos",s.access_token,`&or=(creado_en.gte.${c},actualizado_en.gte.${c})&order=creado_en.desc&limit=500`),
        sel("historial_cambios",s.access_token,`&campo=like.seguimiento%3A*&creadoEn=gte.${c}&order=creadoEn.desc&limit=500`),
      ]);
      consumo.current.acciones=(consumo.current.acciones||0)+1;
      if(cargaEnCurso.current) return false;
      // Una acción nueva de una OC que esta sesión no tiene cargada (OC recién creada por otro usuario): carga completa.
      const ids=new Set(d.ocs.map(o=>o.id)); const arch=new Set(d.ocsArchivadas.map(o=>o.id));
      // (Fase 2 del consumo: una vez por OC faltante en la sesión, y con freno; una OC que esta cuenta no puede ver no
      // provoca una recarga completa cada 2 minutos.)
      const nuevas=(filas||[]).filter(f=>f.oc_id&&!ids.has(f.oc_id)&&!arch.has(f.oc_id)&&!accFaltantes.current.has(f.oc_id));
      if(nuevas.length){ nuevas.forEach(f=>accFaltantes.current.add(f.oc_id)); recargaAuto("acciones_oc_nueva"); return true; }
      setOcs(prev=>{ const r=mezclarAcciones({ocs:prev,sueltas:[]},filas,bit); return r.cambio?r.ocs:prev; });
      setAccionesSueltas(prev=>{ const r=mezclarAcciones({ocs:[],sueltas:prev},filas,bit); return r.cambio?r.sueltas:prev; });
      return true;
    }catch{ return false; }
  };
  accionesRef.current.sincronizarAcciones=sincronizarAcciones;   // (después de su declaración: el objeto se arma más arriba)
  // Tras guardar: una acción de OC relee esa OC como siempre (acciones, bitácora e historial de la OC); una sin OC, solo lo nuevo.
  const tras=async(ocId)=>{ if(ocId) await refrescarOCs([ocId]); else await sincronizarAcciones(); };
  const handleCrearSeguimiento=async(ocId,d)=>{
    const t=session.access_token; const oc=ocs.find(o=>o.id===ocId);
    const fila={id:genId("seg"),oc_id:ocId,categoria:d.categoria,descripcion:d.descripcion.trim(),prioridad:d.prioridad,estado:d.estado||"pendiente",
      responsable_id:d.responsable_id||null,responsable_nombre:d.responsable_nombre||null,fecha_revision:d.fecha_revision||null,
      sobrecosto_estimado:d.sobrecosto_estimado===""||d.sobrecosto_estimado==null?null:Math.round(Number(d.sobrecosto_estimado)),
      ...(accionesBD.current&&String(d.titulo||"").trim()?{titulo:String(d.titulo).trim()}:{})};
    await ins("oc_seguimientos",t,fila);
    if(!accionesBD.current) await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,accion:`Seguimiento especial creado (${etiquetaSeguimiento(fila)} · prioridad ${etiquetaPrioridad(d.prioridad)})`,
      campo:`seguimiento:${fila.id}`,valorNuevo:fila.descripcion.replace(/\n?⟦subsanacion[^⟧]*⟧\s*$/,"").slice(0,300)}).catch(()=>{});
    showToast("Seguimiento registrado"); await tras(ocId);
  };
  // Nueva acción desde el Centro de Acciones (con o sin OC).
  const handleCrearAccion=async(d)=>{
    if(!accionesBD.current) throw new Error("El Centro de Acciones aún no está instalado en la base");
    const fila={id:genId("acc"),oc_id:d.oc_id||null,titulo:d.titulo,descripcion:d.descripcion,categoria:d.categoria,prioridad:d.prioridad||"media",estado:"pendiente",
      responsable_id:d.responsable_id||null,fecha_revision:d.fecha_revision||null,cliente:d.oc_id?null:(d.cliente||null)};
    await ins("oc_seguimientos",session.access_token,fila);
    showToast("Acción creada"); await tras(d.oc_id||null);
  };
  // patch: campos a cambiar; avance: texto opcional de avance o comentario (solo historial).
  const handleActualizarSeguimiento=async(ocId,seg,patch,avance)=>{
    const t=session.access_token; const oc=ocId?ocs.find(o=>o.id===ocId):null;
    const cambios=Object.entries(patch||{}).filter(([k,v])=>k!=="responsable_nombre"||!accionesBD.current).filter(([k,v])=>String(seg[k]??"")!==String(v??""));
    if(!cambios.length&&!String(avance||"").trim()){ showToast("Sin cambios"); return; }
    if(cambios.length){
      const r=await upd("oc_seguimientos",t,seg.id,Object.fromEntries(cambios));
      if(accionesBD.current&&(!Array.isArray(r)||!r.length)) throw new Error("La base no aplicó el cambio (sin permiso o la acción ya no existe). No se modificó nada.");
    }
    if(!accionesBD.current){
      const nombre={prioridad:"prioridad",estado:"estado",responsable_nombre:"responsable",descripcion:"descripción",fecha_revision:"fecha de revisión",sobrecosto_estimado:"sobrecosto estimado",solucion:"solución",categoria:"tipo"};
      const fmtV=(k,v)=>k==="prioridad"?etiquetaPrioridad(v):k==="estado"?etiquetaEstado(v):k==="categoria"?etiquetaCategoria(v):k==="sobrecosto_estimado"?(v==null||v===""?"—":fmt.money(v)):(v==null||v===""?"—":String(v));
      for(const [k,v] of cambios){ if(k==="responsable_id") continue;
        await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
          accion:k==="estado"&&v==="resuelto"?"Seguimiento especial resuelto":`Seguimiento especial: ${nombre[k]||k} cambiado`,campo:`seguimiento:${seg.id}`,
          valorAnterior:fmtV(k,seg[k]).slice(0,300),valorNuevo:fmtV(k,v).slice(0,300)}).catch(()=>{}); }
    }
    if(String(avance||"").trim()) await registrarCambio(t,{ocId:ocId||null,ocNumero:oc?.numero_oc||null,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
      accion:accionesBD.current?"Acción: comentario / avance":`Seguimiento especial: avance (${etiquetaSeguimiento(seg)})`,campo:`seguimiento:${seg.id}`,valorNuevo:String(avance).trim().slice(0,500)});
    showToast(patch?.estado==="resuelto"?"Acción resuelta (queda en el historial)":seg.estado==="resuelto"&&patch?.estado&&patch.estado!=="resuelto"?"Acción reabierta":String(avance||"").trim()&&!cambios.length?"Comentario registrado":"Acción actualizada");
    await tras(ocId);
  };
  const handleEliminarSeguimiento=async(ocId,seg)=>{
    const t=session.access_token; const oc=ocId?ocs.find(o=>o.id===ocId):null;
    if(perfil?.rol!=="admin") throw new Error("Solo un administrador puede eliminar un seguimiento");
    await delConfirmado("oc_seguimientos",t,seg.id);
    if(!accionesBD.current) await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,accion:"Seguimiento especial eliminado (administrador)",campo:`seguimiento:${seg.id}`,valorAnterior:String(seg.descripcion||"").slice(0,300)}).catch(()=>{});
    if(!ocId) setAccionesSueltas(prev=>prev.filter(x=>x.id!==seg.id));
    showToast("Acción eliminada"); if(ocId) await refrescarOCs([ocId]);
  };
  // Categorías (solo administradores; la base lo valida). No se borran: se activan o desactivan.
  const handleGuardarCategoriaAcc=async(d)=>{
    const t=session.access_token;
    if(d.nuevo) await ins("acciones_categorias",t,{id:d.id,etiqueta:d.etiqueta,orden:d.orden});
    else { const r=await upd("acciones_categorias",t,d.id,{activa:!!d.activa}); if(!Array.isArray(r)||!r.length) throw new Error("La base no aplicó el cambio (solo un administrador puede cambiar categorías)"); }
    const cats=await sel("acciones_categorias",t,"&order=orden"); setCategoriasAcc(cats);
    showToast(d.nuevo?"Categoría agregada":d.activa?"Categoría activada":"Categoría desactivada");
  };
  const recargarAcciones=async()=>{ setRecargandoAcc(true); try{ await sincronizarAcciones(); } finally{ setRecargandoAcc(false); } };

  // ─── COMPRA DESDE LA COTIZACIÓN ADJUDICADA (15/10/2026) ───────────
  // Solo lectura de cotizaciones (nunca se modifican). Cada pedido (un proveedor) es UNA compra con la función de
  // siempre (evento, costo y deuda del financiador). Antes de registrarlo se revisa si su marca «Pedido <id>-<n>» ya
  // existe en las compras de la OC: un reintento o un doble toque no crea una segunda compra ni una segunda deuda.
  // Lo comprado se guarda como productos «compra» con id fijo (un reintento no duplica filas).
  const buscarCotizacionOC=(numero)=>buscarCotizacionesDeOC(session.access_token,numero);
  const cargarCotizacionOC=(id)=>cargarCotizacionLectura(session.access_token,id);
  // OC ya registrada sin cotización vinculada (01/12/2026): sugerir y vincular desde «Registrar compra».
  const cotizacionesOC={ onCandidatasCotizacion:(ocMP)=>cotizacionesCandidatasOC(session.access_token,ocMP), onBuscarCotizacionTexto:(q)=>buscarCotizacionesTexto(session.access_token,q),
    onVincularCotizacionOC:async(cotId,numero)=>{ const r=await vincularCotizacionOC(session.access_token,cotId,numero); showToast?.(`Cotización vinculada a la OC ${numero}${r?.adjudicada?" (quedó adjudicada)":""}`); return r; } };
  // ocDatos (Nueva OC, 03/11/2026): la OC recién creada aún no está en «ocs»; se informan su número, monto y productos.
  // silencioso: no cierra ni recarga (lo hace quien llama).
  const handleCompraDesdeCotizacion=async({ocId,pedido,grupos,fecha,fechaEst,financiadorId,codigoCotizacion,ocDatos=null,silencioso=false})=>{
    const t=session.access_token; const oc=ocDatos||ocs.find(o=>o.id===ocId);
    let registrados=0, omitidos=0;
    for(const g of grupos){
      const marca=marcaPedido(pedido,g.n);
      const previas=await sel("eventos_compra",t,`&oc_id=eq.${encodeURIComponent(ocId)}`);
      const yaEsta=previas.some(e=>String(e.notas||"").includes(marca));
      if(!yaEsta){
        const tieneCompras=previas.length>0;
        await registrarCompraOC(t,{ocId,fecha,costo:g.costo,financiadorId:tieneCompras?(oc?.financiador_id||null):financiadorId,
          proveedor:g.proveedor,fechaEntregaEstimada:fechaEst||null,montoVenta:oc?.monto_total||0,
          notas:`${marca} · desde cotización ${codigoCotizacion}`});
        registrados++;
      } else omitidos++;
      const existentes=ocDatos?(Number(ocDatos.n_productos)||0):(oc?.oc_productos_link||[]).length;
      const filas=[
        ...g.filas.map((f,k)=>({id:idFilaCompra(pedido,g.n,f.itemKey,k),descripcion:[f.producto,f.marca,f.modelo].filter(Boolean).join(" · "),
          cantidad:Number(f.cantidad),precio_compra:Math.round(Number(f.unitario)*Number(f.cantidad)),url:String(f.enlace||"").trim()||"sin-link",
          direccion_entrega:String(f.direccion||"").trim()||null})),
        ...g.despachos.filter(d=>d.real>0).map(d=>({id:idFilaDespacho(pedido,g.n,d.envioKey||(d.adicional?"extra":"")),descripcion:`Despacho · ${g.proveedor||"proveedor"}`,
          cantidad:1,precio_compra:d.real,url:"sin-link",direccion_entrega:null})),
      ];
      for(let k=0;k<filas.length;k++){
        try{ await ins("oc_productos_link",t,{...filas[k],oc_id:ocId,orden:existentes+k,origen:"compra",precio_venta:null,creado_por:session.user.id}); }
        catch(e){ if(!/duplicate|23505|409/i.test(String(e?.message||""))) throw e; }   // ya guardada en un intento anterior
      }
    }
    await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
      accion:`Compra registrada desde cotización ${codigoCotizacion} (pedido ${pedido}: ${grupos.length} proveedor${grupos.length===1?"":"es"})`,campo:"compra",valorNuevo:grupos.map(g=>g.proveedor).join(", ")}).catch(()=>{});
    if(silencioso) return {registrados,omitidos};
    showToast(omitidos&&!registrados?"Esta compra ya estaba registrada: no se duplicó":"Compra registrada desde la cotización"); setAccion(null); await cargarTodo();
  };

  // ─── NUEVA OC CON LA COTIZACIÓN BFK (03/11/2026) ───────────
  // Un solo flujo y las funciones de siempre: crea la OC (handleNuevaOCRapida), vincula la cotización elegida por el usuario
  // (cz_guardar_cotizacion_v2, sin recalcular precios) y, solo si el usuario confirmó que compró, registra la compra
  // (handleCompraDesdeCotizacion → registrar_compra_oc). Cada paso es seguro de reintentar: la OC no se vuelve a crear
  // (ocIdCreada), el vínculo ya hecho no se repite y la compra lleva su marca «Pedido» (no se duplica compra ni despacho).
  const handleNuevaOCConCotizacion=async({datos,cotizacion,compra,ocIdCreada,onOCCreada})=>{
    const t=session.access_token; const numero=datos.oc.numero_oc;
    let ocId=ocIdCreada||null;
    if(!ocId){
      try{ ocId=await handleNuevaOCRapida({...datos,continuar:true}); }
      catch(e){ throw Object.assign(new Error(e.message),{validacion:true}); }   // no se creó nada
      onOCCreada?.(ocId);
    }
    let vinculo;
    try{ vinculo=await vincularCotizacionOC(t,cotizacion.id,numero); }
    catch(e){ throw Object.assign(new Error(`La OC ${numero} quedó creada, pero la cotización ${cotizacion.codigo} no se vinculó: ${e.message}`),{validacion:true}); }
    if(!vinculo.yaVinculada) await registrarCambio(t,{ocId,ocNumero:numero,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
      accion:`Cotización ${cotizacion.codigo} vinculada desde Nueva OC${vinculo.adjudicada?" (marcada adjudicada)":""}`,campo:"cotizacion",valorNuevo:cotizacion.codigo}).catch(()=>{});
    let resCompra=null;
    if(compra){
      const nProductos=(datos.oc.productos||[]).length||(datos.links||[]).length;
      try{ resCompra=await handleCompraDesdeCotizacion({...compra,ocId,ocDatos:{numero_oc:numero,monto_total:Number(datos.oc.monto_total)||0,n_productos:nProductos},silencioso:true}); }
      catch(e){ throw new Error(`La OC ${numero} quedó creada y vinculada a la cotización, pero la compra no se completó: ${e.message}`); }
    }
    showToast(compra
      ? (resCompra&&resCompra.omitidos&&!resCompra.registrados?`OC ${numero} vinculada · la compra ya estaba registrada: no se duplicó`:`OC ${numero} creada, vinculada a la cotización ${cotizacion.codigo} y compra registrada`)
      : `OC ${numero} creada y vinculada a la cotización ${cotizacion.codigo} (sin compra registrada)`);
    setAccion(null); setCodigoOcRapida(""); await cargarTodo();
  };

  // «Corregir compra» (15/10/2026): corrige la MISMA compra (editar_compra_oc valida y recalcula costo y deuda; no deja el
  // costo bajo lo pagado al financiador) y después sus productos. Lo comercial no mueve dinero. Pagos y devoluciones FIFO
  // no se tocan. Reintentar es seguro: el costo se fija a un valor final, no se suma.
  const handleCorregirCompra=async({ocId,evento,plan,proveedor,fechaEntrega,motivo,clave})=>{
    const t=session.access_token; const oc=ocs.find(o=>o.id===ocId);
    if(plan.financiero&&perfil?.rol!=="admin") throw new Error("Solo un administrador puede corregir cantidades, precios o despacho de una compra confirmada");
    if(plan.cambiaEvento){
      await editarCompraOC(t,{eventoId:evento.id,fecha:evento.fecha,costo:plan.financiero?plan.costoNuevo:evento.costo_compra,montoVenta:null,
        fechaEntregaEstimada:fechaEntrega||null,proveedor:proveedor||null});
    }
    for(const c of plan.cambiosFilas) await upd("oc_productos_link",t,c.id,c.patch);
    await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
      accion:`Compra corregida (Pedido ${clave})${plan.financiero?"":" · sin cambio de dinero"}${motivo?` · motivo: ${motivo}`:""}`,campo:"compra",
      valorAnterior:plan.financiero?fmt.money(evento.costo_compra):null,valorNuevo:[plan.financiero?fmt.money(plan.costoNuevo):null,...plan.detalle].filter(Boolean).join(" · ").slice(0,500)}).catch(()=>{});
    showToast(plan.financiero?"Compra corregida · costo y deuda recalculados":"Datos de la compra actualizados (sin cambio de dinero)"); await refrescarOCs([ocId]);
  };
  const handleAnularCompra=async({ocId,evento,filas,motivo,clave})=>{
    const t=session.access_token; const oc=ocs.find(o=>o.id===ocId);
    if(perfil?.rol!=="admin") throw new Error("Solo un administrador puede anular una compra");
    await eliminarCompraOC(t,evento.id);   // la base valida (pagos al financiador, bloqueos) y recalcula costo y deuda
    // Sus productos se eliminan después; si alguno fallara, queda sin compra asociada y ya no cuenta como comprado.
    let fallidos=0; for(const id of filas){ try{ await delConfirmado("oc_productos_link",t,id); }catch{ fallidos++; } }
    await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
      accion:`Compra anulada (Pedido ${clave}) · motivo: ${motivo}`,campo:"compra",valorAnterior:fmt.money(evento.costo_compra),valorNuevo:"anulada"}).catch(()=>{});
    showToast(fallidos?`Compra anulada; ${fallidos} producto(s) no se pudieron quitar y quedaron sin compra asociada`:"Compra anulada · costo y deuda recalculados",fallidos?"error":"success"); await refrescarOCs([ocId]);
  };

  // ─── NUEVA OC RÁPIDA (datos desde Mercado Público) ───────────
  const handleNuevaOCRapida=async({pendienteSync, oc, links, direccion_entrega, correo_cliente, vendedorId: vendedorIdElegido, ventaPropia, silencioso=false, continuar=false})=>{
    const t=session.access_token;
    const numero=oc.numero_oc;

    // No permitir duplicados (misma clave normalizada que el índice único de la base)
    const yaExiste=buscarDuplicadoOC(numero);
    if(yaExiste) throw new Error(mensajeDuplicado(yaExiste));

    // Vendedor: el que se eligió en el formulario. Antes se usaba siempre
    // el del perfil que está logueado creando la OC — eso hacía que
    // cargas masivas quedaran mal atribuidas a quien estuviera con la
    // sesión abierta, sin importar quién hizo la venta de verdad.
    const vendedorId = vendedorIdElegido!==undefined ? (vendedorIdElegido||null) : (perfil?.vendedor_id || null);
    // Venta propia solo tiene sentido con vendedor (evita marcarla sin vendedor por un descuido del formulario).
    const esVentaPropia = !!(vendedorId && ventaPropia);

    const fila = pendienteSync
      ? { id:genId("ocv2"), numero_oc:numero, cliente:"POR COMPLETAR",
          vendedor_id:vendedorId, es_venta_propia:esVentaPropia, sync_pendiente:true,
          estado_compra:"pendiente", creado_por:session.user.id }
      : { id:genId("ocv2"), numero_oc:numero,
          cliente:oc.cliente||"", entidad:oc.entidad||"", rut_cliente:oc.rut_cliente||"",
          comuna:oc.comuna||"", contacto:oc.contacto||"", correo_cliente:correo_cliente||"",
          monto_total:oc.monto_total||0, vendedor_id:vendedorId, es_venta_propia:esVentaPropia,
          tipo_despacho:oc.tipo_despacho||"", direccion_entrega:direccion_entrega||"",
          fecha_emision_mp:String(oc.fecha_envio||oc.fecha_creacion||"").slice(0,10)||null,
          fecha_hora_emision_mp:oc.fecha_envio||oc.fecha_creacion||null,
          dias_pago:oc.dias_pago||30, sync_pendiente:false,
          estado_compra:"pendiente", creado_por:session.user.id };

    let nueva;
    try{
      nueva=await ins("ordenes_compra_v2",t,fila);
    }catch(e){
      // La restricción única de la base es la protección real contra dos
      // personas creando la misma OC al mismo tiempo — el chequeo de
      // arriba solo mira lo que este celular ya tenía cargado.
      if(esErrorDuplicado(e))
        throw new Error(`La OC ${numero} ya la cargó alguien más justo ahora`);
      throw e;
    }
    const ocId=(Array.isArray(nueva)?nueva[0]:nueva).id;

    await registrarCambio(t,{ocId,ocNumero:numero,usuarioId:perfil?.id,
      usuarioNombre:perfil?.nombre,accion:"OC creada",campo:"numero_oc",valorNuevo:numero});

    // Productos: uno por cada ítem de la OC, con su link
    const productos = (oc.productos||[]);
    if(productos.length){
      // Fase 4C: ítems estructurados (descripción, cantidad, total de la línea y categoría), como lo vendido.
      for(let i=0;i<productos.length;i++){
        await ins("oc_productos_link",t,{id:genId("lnk"),oc_id:ocId,...lineaVentaDesdeMP(productos[i],i),
          url:links[i]||links[0]||"sin-link",creado_por:session.user.id});
      }
      await guardarFotoMP(ocId,oc);
    } else {
      // OC pendiente de sincronizar: guardamos solo los links
      for(let i=0;i<links.length;i++){
        // Marcador de un producto VENDIDO (origen venta explícito, 15/10/2026): al sincronizar con Mercado Público
        // se completa en la misma línea en vez de agregar otra.
        await ins("oc_productos_link",t,{id:genId("lnk"),oc_id:ocId,
          descripcion:"Producto por completar",url:links[i],orden:i,origen:"venta",creado_por:session.user.id});
      }
    }

    // Guardar/actualizar el catálogo de entidades para autocompletar la próxima vez
    if(!pendienteSync && oc.rut_cliente){
      try{
        await alimentarCatalogoDesdeOC({catalogo:entidadesCatalogo,token:t,usuarioId:session.user.id,rut:oc.rut_cliente,
          datos:{nombre_entidad:oc.cliente||"",comuna:oc.comuna||"",contacto:oc.contacto||"",correo:correo_cliente||""}});
      }catch{}
      const avisoCI=await conciliarContactos(t,ocId,"mp",oc.cargo_contacto);
      if(avisoCI&&!silencioso) setTimeout(()=>showToast(avisoCI,"error"),3200);
    }

    if(silencioso||continuar) return ocId;   // carga masiva (avisa y recarga una sola vez al final) · Nueva OC con cotización (sigue el flujo)
    showToast(pendienteSync
      ? `OC ${numero} guardada — se completará sola cuando esté disponible en Mercado Público`
      : `OC ${numero} creada con datos de Mercado Público`);
    setAccion(null);
    await cargarTodo();
  };

  // ─── SINCRONIZAR CON MERCADO PÚBLICO ─────────────────────────
  // Completa dos tipos de OC:
  //  · las guardadas antes de ser aceptadas (sync_pendiente)
  //  · las históricas que quedaron sin datos de cliente
  // Nunca pisa un dato que ya tenga contenido: solo rellena vacíos.
  // Los códigos de Mercado Público tienen forma 1234-567-AG26 (esCodigoMP, lib/ocs.js).
  // Todo lo demás (ventas directas, otras plataformas) no existe allá.
  // Duplicados: misma clave normalizada que el índice único de la base, entre activas y archivadas.
  const buscarDuplicadoOC=(codigo,excluirId=null)=>buscarOCPorCodigo(codigo,[ocs,ocsArchivadas],excluirId);

  // Foto de Mercado Público de una OC (caché en mp_cache_avisos, id "oc_mp:<id>"). Si falla, no afecta la OC.
  const guardarFotoMP=async(ocId,d)=>{
    const foto=fotoMP(d); if(!foto||!session) return null;
    const t=session.access_token, id=claveFotoMP(ocId), iso=new Date().toISOString();
    try{
      const act=await upd("mp_cache_avisos",t,id,{datos:foto,actualizado_en:iso}).catch(()=>[]);
      if(!Array.isArray(act)||!act.length) await ins("mp_cache_avisos",t,{id,datos:foto,actualizado_en:iso}).catch(()=>{});
    }catch{}
    return foto;
  };

  // Productos vendidos desde Mercado Público: completa solo lo vacío y agrega lo que falta (lib/mercadoPublico.js).
  const aplicarProductosMP=async(oc,productos)=>{
    const t=session.access_token;
    const {actualizar,insertar}=planProductosVenta(oc.oc_productos_link||[],productos||[]);
    for(const a of actualizar) await upd("oc_productos_link",t,a.id,a.patch);
    for(const fila of insertar) await ins("oc_productos_link",t,{id:genId("lnk"),oc_id:oc.id,...fila,url:"sin-link",creado_por:session.user.id});
  };

  // ─── Revisión automática del estado en Mercado Público (Fase 4C) ───
  // Prudente: una marca compartida en la base (mp_cache_avisos "revision_auto") evita que cada usuario
  // o cada recarga repita consultas; se revisan pocas OCs por vez, solo las abiertas cuyo estado puede
  // cambiar y que no se revisaron en los últimos días; nunca cerca del tope diario de Mercado Público.
  const revisionAutomaticaMP=async(listaOcs,fotos)=>{
    if(!session) return;
    const t=session.access_token, ahora=new Date();
    const marca=(await sel("mp_cache_avisos",t,`&id=eq.${CLAVE_REVISION_AUTO}`).catch(()=>[]))[0];
    if(!toca(marca?.datos?.ultima,ahora)) return;
    const uso=(await sel("mp_uso_diario",t,`&id=eq.${hoyISO()}`).catch(()=>[]))[0];
    if((uso?.solicitudes||0)>LIMITE_USO_DIARIO) return;
    const elegidas=elegirRevisionAutomatica(listaOcs,fotos,ahora);
    // Se toma la marca ANTES de consultar: otro dispositivo que abra la app ahora no repite la revisión.
    const datosMarca={ultima:ahora.toISOString(),revisadas:elegidas.length};
    const act=await upd("mp_cache_avisos",t,CLAVE_REVISION_AUTO,{datos:datosMarca,actualizado_en:ahora.toISOString()}).catch(()=>[]);
    if(!Array.isArray(act)||!act.length) await ins("mp_cache_avisos",t,{id:CLAVE_REVISION_AUTO,datos:datosMarca,actualizado_en:ahora.toISOString()}).catch(()=>{});
    if(!elegidas.length) return;
    const canceladasNuevas=[];
    for(const oc of elegidas){
      try{
        const r=await fetch(`/api/oc?codigo=${encodeURIComponent(oc.numero_oc)}`);
        if(r.status===429) break;   // límite por minuto: se deja para la próxima revisión
        const j=await r.json().catch(()=>null);
        const res=resultadoConsultaMP(r.status,j);
        if(res.tipo!=="ok") continue;
        const foto=await guardarFotoMP(oc.id,res.oc);
        if(mpCancelada(foto)) canceladasNuevas.push({id:oc.id,numero_oc:oc.numero_oc,cliente:oc.cliente,nombre:res.oc.nombre_oc});
      }catch{ /* esta OC queda para la próxima revisión */ }
      await new Promise(res=>setTimeout(res,300));
    }
    registrarUsoMP(elegidas.length);
    if(canceladasNuevas.length){
      const lista=[...canceladasEnMP.filter(c=>!canceladasNuevas.some(n=>n.id===c.id)),...canceladasNuevas];
      setCanceladasEnMP(lista); guardarCacheMP("canceladas",lista);
      showToast(`${canceladasNuevas.length} OC cancelada${canceladasNuevas.length>1?"s":""} en Mercado Público: revísala${canceladasNuevas.length>1?"s":""} en el Panel`,"error");
    }
    await cargarTodo("mp_revision");
  };

  const sincronizarPendientes=async(listaOcs,forzar=false)=>{
    const sinDatos=(o)=>
      esCodigoMP(o.numero_oc) && !o.no_en_mp && (
        o.sync_pendiente ||
        !o.rut_cliente ||
        !o.fecha_emision_mp ||
        !o.fecha_hora_emision_mp ||
        String(o.cliente||"").toUpperCase().includes("POR COMPLETAR"));

    // Si viene una lista explícita se procesa tal cual (sincronización manual).
    // Si no, se eligen las que faltan, de a pocas, para no demorar el arranque.
    const candidatas = forzar
      ? (listaOcs||[])
      : (listaOcs||[]).filter(o=>sinDatos(o)&&!intentadas.current.has(o.id)).slice(0,6);

    if(!candidatas.length) return 0;
    const t=session.access_token;
    let completadas=0;

    for(const oc of candidatas){
      if(!forzar) intentadas.current.add(oc.id); // en modo automático, no reintentar
      try{
        const r=await fetch(`/api/oc?codigo=${encodeURIComponent(oc.numero_oc)}`);
        if(!r.ok){
          // 404: Mercado Público respondió que no tiene esa OC (código inexistente o aún no publicada).
          // Se marca para dejar de reintentarla en cada carga. Otros errores (MP caído) no marcan nada.
          if(r.status===404&&!oc.sync_pendiente){
            try{ await upd("ordenes_compra_v2",t,oc.id,{sync_pendiente:false,no_en_mp:true}); }catch{}
          }
          continue;
        }
        const j=await r.json();
        if(!j.ok||!j.oc) continue;
        const d=j.oc;

        // Solo se rellena lo vacío; la fecha de emisión siempre viene de Mercado Público (lib/mercadoPublico.js).
        await upd("ordenes_compra_v2",t,oc.id,cambiosOCDesdeMP(oc,d));
        // Fase 4A: la fecha real de compra (evento de compra) es otro dato y Mercado Público nunca la reemplaza.
        // Productos vendidos: solo se completan campos vacíos; los comprados (origen compra) nunca se tocan.
        await aplicarProductosMP(oc,d.productos);
        await guardarFotoMP(oc.id,d);

        // Alimentar el catálogo de entidades
        if(d.rut_cliente){
          try{
            await alimentarCatalogoDesdeOC({catalogo:entidadesCatalogo,token:t,usuarioId:session.user.id,rut:d.rut_cliente,
              datos:{nombre_entidad:d.cliente||"",comuna:d.comuna||"",contacto:d.contacto||"",correo:oc.correo_cliente||d.correo_cliente||""}});
          }catch{}
          await conciliarContactos(t,oc.id,"mp",d.cargo_contacto);   // los pendientes quedan visibles en la ficha
        }
        completadas++;
      }catch{ /* si una falla, seguimos con el resto */ }
    }
    return completadas;
  };

  // Sincronización masiva a pedido (para completar el histórico de una vez)
  const [sincronizando,setSincronizando]=useState(null); // {hechas,total}
  const completarTodasDesdeMP=async()=>{
    const pendientes=ocs.filter(o=>
      esCodigoMP(o.numero_oc) && !o.no_en_mp &&
      (o.sync_pendiente||!o.rut_cliente||!o.fecha_emision_mp||!o.fecha_hora_emision_mp||
       String(o.cliente||"").toUpperCase().includes("POR COMPLETAR")));
    if(!pendientes.length){ showToast("No hay OCs por completar"); return; }
    if(!confirmarSiCercaDelLimite(pendientes.length)) return;
    intentadas.current.clear();
    setSincronizando({hechas:0,total:pendientes.length});
    let ok=0;
    for(let i=0;i<pendientes.length;i+=4){
      const lote=pendientes.slice(i,i+4);
      ok+=await sincronizarPendientes(lote,true);   // forzar: procesa el lote completo
      setSincronizando({hechas:Math.min(i+4,pendientes.length),total:pendientes.length,ok});
    }
    setSincronizando(null);
    const fallaron=pendientes.length-ok;
    showToast(fallaron>0
      ? `${ok} completadas · ${fallaron} no están en Mercado Público o no hubo respuesta`
      : `${ok} OCs completadas`);
    registrarUsoMP(pendientes.length);
    await cargarTodo();
  };

  // A diferencia de completarTodasDesdeMP (solo las que les falta algo),
  // esta pasa por TODAS las OC de Mercado Público, tengan o no ya una
  // fecha guardada, para que cualquier fecha vieja o mal cargada se
  // corrija contra lo que diga Mercado Público hoy. No se filtra por
  // no_en_mp: si antes falló la búsqueda por algo transitorio, acá se
  // le da otra oportunidad en vez de dejarla marcada para siempre.
  const corregirFechasTodas=async()=>{
    const candidatas=ocs.filter(o=>esCodigoMP(o.numero_oc));
    if(!candidatas.length){ showToast("No hay OCs de Mercado Público para revisar"); return; }
    if(!confirmarSiCercaDelLimite(candidatas.length)) return;
    // Toast inmediato: no depende de que el botón esté a la vista en pantalla.
    showToast(`Revisando ${candidatas.length} OC contra Mercado Público…`);
    intentadas.current.clear();
    setSincronizando({hechas:0,total:candidatas.length});
    let ok=0;
    try{
      for(let i=0;i<candidatas.length;i+=4){
        const lote=candidatas.slice(i,i+4);
        ok+=await sincronizarPendientes(lote,true);
        setSincronizando({hechas:Math.min(i+4,candidatas.length),total:candidatas.length,ok});
      }
    } finally {
      setSincronizando(null); // pase lo que pase, el botón no debe quedar trabado
    }
    const fallaron=candidatas.length-ok;
    showToast(fallaron>0
      ? `${ok} fechas de OC revisadas · ${fallaron} sin respuesta de Mercado Público`
      : `${ok} fechas de OC revisadas contra Mercado Público (la fecha de compra no se modifica)`);
    registrarUsoMP(candidatas.length);
    await cargarTodo();
  };

  const handleGuardarAporte=async({id,socio,tipo,monto,fecha,medio,notas})=>{
    const t=session.access_token;
    const fila={socio,tipo,monto,fecha,medio:medio||null,notas:notas||null};
    if(id){
      await upd("aportes_socios",t,id,fila);
      showToast("Movimiento actualizado");
    } else {
      await ins("aportes_socios",t,{id:genId("ap"),...fila,creado_por:session.user.id});
      showToast(tipo==="retiro"?"Retiro registrado":"Aporte registrado");
    }
    await cargarTodo();
  };

  const handleEliminarAporte=async(id)=>{
    if(perfil?.rol!=="admin"){ showToast("Solo un administrador puede eliminar","error"); return; }
    await del("aportes_socios",session.access_token,id);
    showToast("Movimiento eliminado");
    await cargarTodo();
  };

  // ─── CONCILIACIÓN BANCARIA: registrar cobros detectados ──────
  // Deja constancia del período importado y su saldo de cierre
  const registrarCartola=async(info,{cobros=0,egresos=0}={})=>{
    if(!info) return;
    // Totales del banco por mes: son la base de la conciliación.
    // Igual que con saldo_banco: un PATCH a un id que no existe
    // todavía (mes recién importado) responde 200 OK sin filas,
    // no lanza error — hay que revisar el resultado, no solo el catch.
    for(const m of (info.meses||[])){
      const fila={...m,actualizado:new Date().toISOString()};
      const actualizadas=await upd("banco_mensual",session.access_token,m.id,fila).catch(()=>[]);
      if(!Array.isArray(actualizadas)||actualizadas.length===0){
        try{ await ins("banco_mensual",session.access_token,fila); }catch{}
      }
    }
    try{
      await ins("cartolas_importadas",session.access_token,{
        id:genId("cart"), fecha_desde:info.desde, fecha_hasta:info.hasta,
        n_movimientos:info.movimientos, n_cobros:cobros, n_egresos:egresos,
        saldo_final:info.saldoFinal, creado_por:session.user.id});
    }catch{}
  };

  // Fase 4C: un abono puede cubrir una factura, varias del mismo RUT o ser parcial; todos los cobros
  // de la cartola se insertan en UNA sola solicitud (todo o nada). Los depósitos de vale vista ya
  // registrados solo se marcan como cobrados en el banco (no se duplica el cobro).
  const handleCobrosDesdeCartola=async(cobros,infoCartola,valeVistas=[],marca=null,{mantenerAbierto}={})=>{
    const t=session.access_token;
    if(cobros.length&&marca?.marca){
      // Desde la cartola: la base registra el abono una sola vez (marca del movimiento) o lo vincula a un cobro manual.
      await rpcCartola(t,"registrar_movimiento_cartola",{p_marca:marca.marca,p_tipo:"cobro",p_vincular:marca.vincular||null,p_confirmo_distinto:!!marca.confirmoDistinto,
        p_filas:marca.vincular?null:cobros.map(c=>({id:genId("evp"),oc_id:c.ocId,fecha:c.fecha,monto:c.monto,notas:`Desde cartola: ${String(c.descripcion||"").slice(0,120)}`,creado_por:session.user.id}))});
      if(!marca.vincular) for(const c of cobros){
        const oc=ocs.find(o=>o.id===c.ocId);
        await registrarCambio(t,{ocId:c.ocId,ocNumero:c.numeroOc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
          accion:c.parcial?"Abono parcial registrado desde la cartola del banco":c.tipo==="varias"?"Cobro registrado desde la cartola (un abono para varias facturas)":"Cobro registrado desde la cartola del banco",
          campo:"monto_cobrado",valorAnterior:fmt.money(oc?.monto_cobrado||0),valorNuevo:`+${fmt.money(c.monto)}`}).catch(()=>{});
      }
    } else if(cobros.length){
      // El cobrado y su estado los recalcula la base desde los cobros registrados (Fase 4B).
      await ins("eventos_pago_cliente",t,cobros.map(c=>({id:c.id||genId("evp"),oc_id:c.ocId,fecha:c.fecha,monto:c.monto,
        notas:`Desde cartola: ${String(c.descripcion||"").slice(0,120)}`,creado_por:session.user.id})));
      for(const c of cobros){
        const oc=ocs.find(o=>o.id===c.ocId);
        await registrarCambio(t,{ocId:c.ocId,ocNumero:c.numeroOc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
          accion:c.parcial?"Abono parcial registrado desde la cartola del banco":c.tipo==="varias"?"Cobro registrado desde la cartola (un abono para varias facturas)":"Cobro registrado desde la cartola del banco",
          campo:"monto_cobrado",valorAnterior:fmt.money(oc?.monto_cobrado||0),valorNuevo:`+${fmt.money(c.monto)}`}).catch(()=>{});
      }
    }
    for(const v of valeVistas){
      await upd("eventos_pago_cliente",t,v.eventoId,{cobrado_en_banco:true});
      await registrarCambio(t,{ocId:v.ocId,ocNumero:v.numeroOc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
        accion:"Vale vista/cheque cobrado en el banco (cartola)",campo:"cobrado_en_banco",valorAnterior:"no",valorNuevo:`sí · ${fmt.date(v.fecha)}`}).catch(()=>{});
    }
    const total=cobros.reduce((s,c)=>s+c.monto,0);
    await registrarCartola(infoCartola,{cobros:cobros.length});
    showToast(cobros.length||valeVistas.length
      ? [cobros.length&&`${cobros.length} cobro${cobros.length!==1?"s":""} registrado${cobros.length!==1?"s":""} · ${fmt.money(total)}`,
         valeVistas.length&&`${valeVistas.length} vale vista${valeVistas.length!==1?"s":""} cobrado${valeVistas.length!==1?"s":""} en el banco`].filter(Boolean).join(" · ")
      : `Totales del banco guardados · ${(infoCartola?.meses||[]).length} mes(es)`);
    if(!mantenerAbierto) setAccion(null); await cargarTodo();   // registro en serie: la cartola sigue abierta
  };

  // Mercado Público es inestable (ellos mismos la marcan "Beta"): si
  // falla una vez, se reintenta antes de dejar el aviso vacío en silencio.
  const fetchConReintento=async(url)=>{
    for(let intento=0;intento<2;intento++){
      try{
        const r=await fetch(url);
        if(r.ok) return r;
      }catch{ /* reintenta */ }
      if(intento===0) await new Promise(res=>setTimeout(res,1500));
    }
    return null;
  };

  // ─── OCs esperando aceptación en Mercado Público ─────────────
  // Se consultan al abrir la app: son ventas que todavía no
  // entran al sistema porque nadie las aceptó en el portal.
  const [verificandoPorAceptar,setVerificandoPorAceptar]=useState(false);
  const revisarPorAceptar=async()=>{
    setVerificandoPorAceptar(true);
    try{
      const r=await fetchConReintento("/api/oc?listar=enviadaproveedor&dias=30");
      if(!r) return;
      const j=await r.json();
      if(!j.ok) return;
      const norm=normalizarCodigoOC;   // misma clave que el índice único de la base (lib/ocs.js)
      const cargadas=new Set([...ocs,...ocsArchivadas].map(o=>norm(o.numero_oc)));
      const filtradas=(j.ocs||[]).filter(o=>!cargadas.has(norm(o.numero_oc)));
      setPorAceptar(filtradas);
      guardarCacheMP("porAceptar",filtradas);
      registrarUsoMP(30); // aproximado: 1 solicitud por día escaneado
    }catch{ /* si falla, simplemente no se muestra el aviso */ }
    finally{ setVerificandoPorAceptar(false); }
  };


  // ─── OCs ya aceptadas en Mercado Público, pero aún no cargadas ──
  // A diferencia de revisarPorAceptar (informativo), estas ya se
  // pueden traer — solo falta que Kevin las revise y confirme una a una.
  const [verificandoAceptadas,setVerificandoAceptadas]=useState(false);
  const revisarAceptadasSinCargar=async()=>{
    setVerificandoAceptadas(true);
    try{
      const r=await fetchConReintento("/api/oc?listar=aceptadas&dias=30");
      if(!r) return;
      const j=await r.json();
      if(!j.ok) return;
      const norm=normalizarCodigoOC;   // misma clave que el índice único de la base (lib/ocs.js)
      const cargadas=new Set([...ocs,...ocsArchivadas].map(o=>norm(o.numero_oc)));
      const filtradas=(j.ocs||[]).filter(o=>!cargadas.has(norm(o.numero_oc)));
      setAceptadasSinCargar(filtradas);
      guardarCacheMP("aceptadas",filtradas);
      registrarUsoMP(30);
    }catch{ /* si falla, simplemente no se muestra el aviso */ }
    finally{ setVerificandoAceptadas(false); }
  };


  // ─── OCs que YA están cargadas en la app pero se cancelaron en MP ──
  // Compara el estado actual en Mercado Público contra lo que tenemos.
  // Ojo: solo alcanza a ver órdenes cuya fecha de emisión cae dentro de
  // la ventana de 90 días (limitación de la API pública de MP, que solo
  // permite buscar día por día).
  const [canceladasEnMP,setCanceladasEnMP]=useState([]);
  const [verificandoCanceladas,setVerificandoCanceladas]=useState(false);
  const revisarCanceladasEnMP=async()=>{
    setVerificandoCanceladas(true);
    try{
      const r=await fetchConReintento("/api/oc?listar=todas&dias=90");
      if(!r) return;
      const j=await r.json();
      if(!j.ok) return;
      const norm=normalizarCodigoOC;   // misma clave que el índice único de la base (lib/ocs.js)
      const canceladasMP=new Map();
      for(const o of (j.ocs||[])) if(Number(o.codigo_estado)===9) canceladasMP.set(norm(o.numero_oc),o);
      const encontradas=[];
      for(const oc of ocs){
        if(!esCodigoMP(oc.numero_oc)||oc.no_en_mp) continue;
        const enMP=canceladasMP.get(norm(oc.numero_oc));
        if(enMP) encontradas.push({id:oc.id,numero_oc:oc.numero_oc,cliente:oc.cliente,nombre:enMP.nombre});
      }
      setCanceladasEnMP(encontradas);
      guardarCacheMP("canceladas",encontradas);
      registrarUsoMP(90);
    }catch{ /* si falla, simplemente no se muestra el aviso */ }
    finally{ setVerificandoCanceladas(false); }
  };


  // ─── Validación exhaustiva: TODAS las OC cargadas, una por una ──
  // A diferencia de revisarCanceladasEnMP (que depende de una ventana de
  // 90 días por fecha de emisión), esto consulta cada OC directamente por
  // su código — sin importar cuán vieja sea — así que encuentra
  // cancelaciones que el escaneo por fecha no puede ver. De paso corrige
  // el estado "no_en_mp" si había quedado mal marcado.
  const [validandoTodo,setValidandoTodo]=useState(null); // {hechas,total}
  const validarTodoContraMP=async()=>{
    const candidatas=ocs.filter(o=>esCodigoMP(o.numero_oc));
    if(!candidatas.length){ showToast("No hay OCs de Mercado Público para validar"); return; }
    if(!confirmarSiCercaDelLimite(candidatas.length)) return;
    showToast(`Validando ${candidatas.length} OC contra Mercado Público…`);
    setValidandoTodo({hechas:0,total:candidatas.length});
    const canceladas=[];
    const t=session.access_token;
    for(let i=0;i<candidatas.length;i+=4){
      const lote=candidatas.slice(i,i+4);
      await Promise.all(lote.map(async(oc)=>{
        try{
          const r=await fetch(`/api/oc?codigo=${encodeURIComponent(oc.numero_oc)}`);
          if(r.status===404){
            if(!oc.no_en_mp) await upd("ordenes_compra_v2",t,oc.id,{no_en_mp:true}).catch(()=>{});
            return;
          }
          const j=await r.json();
          if(!j.ok||!j.oc) return;
          if(oc.no_en_mp) await upd("ordenes_compra_v2",t,oc.id,{no_en_mp:false}).catch(()=>{});
          await guardarFotoMP(oc.id,j.oc);
          if(Number(j.oc.codigo_estado)===9){
            canceladas.push({id:oc.id,numero_oc:oc.numero_oc,cliente:oc.cliente,nombre:j.oc.nombre_oc});
          }
        }catch{ /* esta OC queda sin validar, se sigue con el resto */ }
      }));
      setValidandoTodo({hechas:Math.min(i+4,candidatas.length),total:candidatas.length});
      if(i+4<candidatas.length) await new Promise(res=>setTimeout(res,200));
    }
    setValidandoTodo(null);
    setCanceladasEnMP(canceladas);
    guardarCacheMP("canceladas",canceladas);
    showToast(canceladas.length>0
      ? `${canceladas.length} OC cancelada${canceladas.length>1?"s":""} encontrada${canceladas.length>1?"s":""}`
      : "Ninguna cancelada — todo al día");
    registrarUsoMP(candidatas.length);
    await cargarTodo();
  };

  // ─── Cargar de una vez todas las aceptadas que faltan ───────────
  // Reutiliza exactamente la misma lógica de creación que el flujo
  // manual (handleNuevaOCRapida), solo que sin pedir el link uno a uno:
  // queda "sin-link" y se completa después desde el detalle de la OC.
  const [cargandoAceptadas,setCargandoAceptadas]=useState(null); // {hechas,total}
  // Fase 4A: el vendedor es obligatorio (se elige una vez para todo el lote) y se puede indicar
  // venta propia. Las que Mercado Público informe canceladas, o que ya existan, no se cargan.
  const handleCargarTodasAceptadas=async({vendedorId,ventaPropia}={})=>{
    if(!vendedorId){ showToast("Elige el vendedor de estas OCs antes de cargarlas","error"); return; }
    const pendientes=aceptadasSinCargar.filter(a=>!buscarDuplicadoOC(a.numero_oc));   // las ya cargadas no se repiten
    if(!pendientes.length){ showToast("No hay OCs aceptadas por cargar"); return; }
    setCargandoAceptadas({hechas:0,total:pendientes.length});
    let ok=0, canceladas=0, noDisponibles=0, existentes=0, fallas=0;
    for(let i=0;i<pendientes.length;i++){
      const item=pendientes[i];
      try{
        if(buscarDuplicadoOC(item.numero_oc)){ existentes++; }
        else{
          const r=await fetch(`/api/oc?codigo=${encodeURIComponent(item.numero_oc)}`);
          const j=await r.json().catch(()=>null);
          const res=resultadoConsultaMP(r.status,j);
          if(res.tipo==="ok"&&res.estado.tipo==="cancelada") canceladas++;
          else if(res.tipo==="ok"){
            const links=(res.oc.productos||[]).length ? res.oc.productos.map(()=>"sin-link") : ["sin-link"];
            await handleNuevaOCRapida({pendienteSync:false, oc:res.oc, links,
              direccion_entrega:res.oc.direccion||"", correo_cliente:res.oc.correo_cliente||"",
              vendedorId, ventaPropia:!!ventaPropia, silencioso:true});
            ok++;
          }
          else if(res.tipo==="no_disponible") noDisponibles++;
          else fallas++;
        }
      }catch{ fallas++; /* si una falla, seguimos con el resto */ }
      setCargandoAceptadas({hechas:i+1,total:pendientes.length});
    }
    setCargandoAceptadas(null);
    const extra=[canceladas&&`${canceladas} cancelada${canceladas!==1?"s":""} en MP (no se cargaron)`,existentes&&`${existentes} ya existía${existentes!==1?"n":""}`,
      noDisponibles&&`${noDisponibles} no disponible${noDisponibles!==1?"s":""} en MP`,fallas&&`${fallas} sin respuesta`].filter(Boolean).join(" · ");
    const vend=vendedores.find(v=>v.id===vendedorId)?.nombre||"el vendedor elegido";
    showToast(`${ok} OC${ok!==1?"s":""} cargada${ok!==1?"s":""} a nombre de ${vend}${ventaPropia?" (venta propia)":""}${extra?` · ${extra}`:""}`,(canceladas||noDisponibles||fallas)?"error":undefined);
    setAccion(null);
    await cargarTodo();
  };


  // ─── EGRESOS DE LA CARTOLA ───────────────────────────────────
  // Cada cargo del banco se registra según lo que sea: devolución
  // a un financista (con reparto FIFO), pago a vendedor o gasto.
  const handleEgresosDesdeCartola=async(egresos,infoCartola,{mantenerAbierto}={})=>{
    const t=session.access_token;
    let nFin=0,nVen=0,nGas=0;
    const repartidoEnLote=new Map();
    const pagosEnLote=[];

    for(const e of egresos){
      const enBase=!!e.marca;   // desde la cartola: la base registra una sola vez (marca) o vincula un registro manual
      const opBase={p_marca:e.marca,p_vincular:e.vincular||null,p_confirmo_distinto:!!e.confirmoDistinto};
      if(e.tipo==="financiador"){
        // Lo ya repartido dentro de esta misma cartola (el estado de pantalla aún no se recarga)
        // Mismo criterio que el abono manual (Fase 4B); lo ya repartido en este lote se descuenta.
        const pendientes=ocsPendientesFinanciador(ocs,e.destinoId,difsHistoricas)
          .map(o=>({...o,monto_pagado_fin:Number(o.monto_pagado_fin||0)+(repartidoEnLote.get(o.id)||0)}));
        const {reparto}=repartirFIFO(e.monto,pendientes);
        // Una sola operación transaccional: pagos, OC, saldo e historial juntos (FIFO global: OC más antigua primero)
        if(enBase) await rpcCartola(t,"registrar_pago_financiador_cartola",{...opBase,p_financiador_id:e.destinoId,p_fecha:e.fecha,p_monto:Number(e.monto),
          p_asignaciones:reparto.map(r=>({oc_id:r.oc.id,monto:Number(r.asignado)}))});
        else await registrarPagoFinanciador(t,{financiadorId:e.destinoId,fecha:e.fecha,monto:e.monto,origen:"cartola",
          asignaciones:reparto.map(r=>({ocId:r.oc.id,monto:r.asignado}))});
        reparto.forEach(r=>repartidoEnLote.set(r.oc.id,(repartidoEnLote.get(r.oc.id)||0)+r.asignado));
        nFin++;
      }

      if(e.tipo==="vendedor"){
        // Misma función y misma regla de saldo que el pago desde Vendedores.
        // Los pagos ya hechos en este mismo lote se acumulan (el estado de pantalla aún no se recarga).
        const datosPago={userId:session.user.id,id:genId("pv"),vendedorId:e.destinoId,
          monto:e.monto,fecha:e.fecha,mes:e.mesCom,anio:e.anioCom,notas:`Desde cartola: ${e.descripcion}`,referencia:e.operacion||"",
          ocs,ivaMensual,pagosVendedor:[...pagosVendedor,...pagosEnLote],cierres};
        let fila;
        if(enBase){
          // Comisión y apoyo en gestión se calculan igual que hoy; la base los valida y escribe pago + OCs en una transacción.
          const p=prepararPagoVendedor(datosPago); fila=p.fila;
          await rpcCartola(t,"registrar_movimiento_cartola",{...opBase,p_tipo:"vendedor",p_filas:e.vincular?null:[p.fila],p_ocs_vendedor_pagado:e.vincular?[]:p.ocIds});
        } else fila=(await registrarPagoVendedor({ins,upd,token:t,...datosPago})).fila;
        pagosEnLote.push(fila);
        nVen++;
      }

      if(e.tipo==="gasto"){
        const {anio:aG,mes:mG}=anioMesDe(e.fecha);   // sin Date: el día 1 no cae en el mes anterior
        const filaGasto={id:genId("gas"),categoria_id:e.categoriaId,subcategoria:null,monto:e.monto,mes:mG,anio:aG,
          fecha:e.fecha,detalle:`Desde cartola: ${e.descripcion}`,creado_por:session.user.id};
        if(enBase) await rpcCartola(t,"registrar_movimiento_cartola",{...opBase,p_tipo:"gasto",p_filas:e.vincular?null:[filaGasto]});
        else await ins("gastos_indirectos",t,filaGasto);
        nGas++;
      }
    }

    const partes=[];
    if(nFin) partes.push(`${nFin} a financistas`);
    if(nVen) partes.push(`${nVen} a vendedores`);
    if(nGas) partes.push(`${nGas} gastos`);
    await registrarCartola(infoCartola,{egresos:egresos.length});
    showToast(`Egresos registrados: ${partes.join(" · ")}`);
    if(!mantenerAbierto) setAccion(null); await cargarTodo();
  };

  // Retiro de capital desde la cartola (Etapa 2): es patrimonio, nunca gasto. Medio bancario (pasa por la caja).
  // Retiro de capital desde la cartola: la base lo registra una sola vez (marca del movimiento) o lo vincula a un
  // retiro manual. Nunca actualiza un registro existente.
  const handleRetiroDesdeCartola=async({marca,vincular,confirmoDistinto,socio,monto,fecha,notas,mantenerAbierto})=>{
    await rpcCartola(session.access_token,"registrar_movimiento_cartola",{p_marca:marca,p_tipo:"retiro",p_vincular:vincular||null,p_confirmo_distinto:!!confirmoDistinto,
      p_filas:vincular?null:[{id:genId("ap"),socio,tipo:"retiro",monto,fecha,medio:"Transferencia BancoEstado",notas:notas||null,creado_por:session.user.id}]});
    showToast("Retiro registrado");
    if(!mantenerAbierto) setAccion(null); await cargarTodo();
  };

  // Alerta de posible duplicado (la pone la base): el usuario la quita tras revisar.
  const handleQuitarAlertaCartola=async(tabla,id)=>{
    await rpcCartola(session.access_token,"cartola_quitar_alerta",{p_tabla:tabla,p_id:id});
    showToast("Alerta revisada"); await cargarTodo();
  };

  // Registros actuales de la base para la verificación final de la cartola (no usa el estado de pantalla).
  // Si una lectura falla, lanza el error y NO se registra nada.
  const leerDatosConciliacion=async()=>{
    const t=session.access_token;
    const [ocsD,finD,vendD,gastD,pagVD,pagoFinSueltosD,aporD,decD]=await Promise.all([
      selOCs(t), sel("financiadores",t), sel("vendedores",t), sel("gastos_indirectos",t),
      sel("pagos_vendedor",t), sel("eventos_pago_financiamiento",t,"&oc_id=is.null"), sel("aportes_socios",t),
      leerDecisionesConciliacion().catch(()=>null),
    ]);
    const reemD=await leerReembolsos(t);   // [] sin la migración del 24/11/2026
    return {ocs:ocsD,financiadores:finD,vendedores:vendD,gastos:gastD,pagosVendedor:pagVD,pagoFinSueltos:pagoFinSueltosD,aportes:aporD,decisiones:decD||[],reembolsos:reemD||[]};
  };

  // Decisiones de conciliación (21/10/2026): «es este registro» / «no corresponde». Se guardan aparte con una función
  // de la base (no crean ni cambian registros financieros). Sin la actualización de la base → null (solo consulta).
  const leerDecisionesConciliacion=async()=>{
    try{ return await sel("conciliacion_decisiones",session.access_token,"&anulado_en=is.null&order=id"); }
    catch{ return null; }
  };
  const decidirConciliacion=async({marca,decision,tabla,ids,operacion,descripcion,silencioso})=>{
    await rpcCartola(session.access_token,"conciliacion_decidir",{p_marca:marca,p_decision:decision,p_tabla:tabla,p_ids:ids,p_operacion:operacion||null,p_descripcion:descripcion||null});
    if(!silencioso) showToast(decision==="vinculado"?"Conciliado con el registro existente (no se creó nada)":"Coincidencia descartada para este movimiento");   // el lote muestra su propio resumen
  };
  // Abono del proveedor = reembolso de una compra de venta privada anulada (24/11/2026): se guarda en la compra con la marca del
  // movimiento (vp_registrar_reembolso); no crea ingresos ni toca otros registros.
  const reembolsoDesdeCartola=async({compraId,fecha,monto,marca})=>{
    await registrarReembolso(session.access_token,{compraId,fecha,monto,marca});
    showToast(`Reembolso registrado · ${fmt.money(monto)} (conciliado con la cartola)`);
    await cargarVP();
  };
  const anularDecisionConciliacion=async(id,{silencioso}={})=>{
    await rpcCartola(session.access_token,"conciliacion_anular",{p_id:id,p_motivo:"Deshecho desde la cartola"});
    if(!silencioso) showToast("Decisión deshecha");
  };

  // ─── ABONO A FINANCIADOR con reparto FIFO ────────────────────
  const handleAbonoFinanciador=async({financiadorId,fecha,referencia,montoTotal,sobrante,asignaciones})=>{
    const t=session.access_token;
    // Una sola operación transaccional (si algo falla, no se guarda nada). El resto sin OC lo calcula la base.
    await registrarPagoFinanciador(t,{financiadorId,fecha,monto:montoTotal,origen:"abono",
      asignaciones:asignaciones.map(a=>({ocId:a.ocId,monto:a.monto}))});

    const completas=asignaciones.filter(a=>a.completa).length;
    showToast(`Abono de ${fmt.money(montoTotal)} · ${completas} OC${completas!==1?"s":""} saldada${completas!==1?"s":""}`);
    setAccion(null); await cargarTodo();
  };

  const handleGuardarSaldoBanco=async({saldo,fecha,nota})=>{
    const t=session.access_token;
    const fila={saldo:Number(saldo),fecha_corte:fecha,nota:nota||null,actualizado_por:session.user.id};
    // upd() hace PATCH ?id=eq.actual: si esa fila no existe todavía,
    // Supabase responde 200 OK con un arreglo vacío (no lanza error),
    // así que hay que revisar si realmente actualizó algo antes de
    // decidir si corresponde crear la fila con insert.
    const actualizadas=await upd("saldo_banco",t,"actual",fila).catch(()=>[]);
    if(!Array.isArray(actualizadas)||actualizadas.length===0){
      await ins("saldo_banco",t,{id:"actual",...fila});
    }
    showToast(`Saldo del banco fijado en ${fmt.money(saldo)}`);
    setAccion(null); await cargarTodo();
  };

  // ─── COMPRA RÁPIDA sobre una OC ya creada ────────────────────
  const handleCompraRapida=async({ocId,costoCompra,fecha,fechaEst,financiadorId,proveedor})=>{
    const t=session.access_token;
    const oc=ocs.find(o=>o.id===ocId);

    // Fase 4B: evento de compra, costo de la OC, deuda del financiador e historial en una sola transacción de la base.
    await registrarCompraOC(t,{ocId,fecha,costo:costoCompra,financiadorId,proveedor,fechaEntregaEstimada:fechaEst,montoVenta:oc?.monto_total||0});
    showToast("Compra registrada"); setAccion(null); await refrescarOCs([ocId]);
  };

  const handleExportarTodo=async()=>{
    if(perfil?.rol!=="admin"){ showToast("Solo el administrador puede exportar"); return; }
    setExportando(true);
    try{
      // Misma función que "Exportar Excel completo" (Administración): solo lee, no escribe nada.
      const {errores}=await exportarExcelRespaldo({sel,token:session.access_token});
      showToast(errores.length?`Excel descargado, pero no se pudo leer: ${errores.map(e=>e.Hoja).join(", ")}`:"Excel descargado");
    }catch(e){ showToast("Error al exportar: "+e.message); }
    finally{ setExportando(false); }
  };

  const handleEntrega=async(data)=>{
    const t=session.access_token; const oc=ocs.find(o=>o.id===data.ocId);
    await ins("eventos_entrega",t,{id:genId("eve"),oc_id:data.ocId,fecha:data.fecha,persona_recibe:data.personaRecibe,creado_por:session.user.id});
    await upd("ordenes_compra_v2",t,data.ocId,{estado_entrega:"confirmada"});
    await registrarCambio(t,{ocId:data.ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,
      usuarioNombre:perfil?.nombre,accion:"Entrega confirmada",campo:"estado_entrega",valorNuevo:data.personaRecibe||"confirmada"});
    showToast("Entrega confirmada"); setAccion(null); await refrescarOCs([data.ocId]);
  };
  const handleFactura=async(data)=>{
    const t=session.access_token; const oc=ocs.find(o=>o.id===data.ocId);
    // Fase 3 exentas: mismas reglas que el formulario. El tipo lo fija la clasificación APROBADA de la OC
    // (exenta → DTE 34 con monto exento e IVA $0; afecta o histórica → DTE 33, fila idéntica a la de siempre).
    if(!oc) throw new Error("OC no encontrada");
    const tipo=tipoFacturaDeOC(oc);
    const v=validarRegistroFactura(oc,{tipoDte:data.tipoDte??33,numero:data.numeroFactura,fecha:data.fecha,monto:data.monto,confirmaEmitida:data.confirmaEmitida}); if(v) throw new Error(v);
    // Lo facturado (solo facturas vigentes) y el estado de cobro los recalcula la base (Fase 4B).
    await ins("eventos_factura",t,{id:genId("evf"),oc_id:data.ocId,fecha:data.fecha,numero_factura:data.numeroFactura,monto:data.monto,nota_credito:data.notaCredito||null,factura_anulada_numero:data.facturaAnuladaNumero||null,motivo_diferencia:data.motivoDiferencia||null,creado_por:session.user.id,
      ...(tipo===34?camposFacturaExenta(oc,data.monto):{})});
    await registrarCambio(t,{ocId:data.ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,
      usuarioNombre:perfil?.nombre,accion:data.esReemision?"Factura reemitida":"Factura registrada",campo:"numero_factura",valorNuevo:`${tipo===34?"DTE 34 ":""}N°${data.numeroFactura} · ${fmt.money(data.monto)}`});
    showToast(data.esReemision?`Factura${tipo===34?" exenta":""} reemitida (anula N°${data.facturaAnuladaNumero} con NC ${data.notaCredito})`:tipo===34?"Factura exenta (DTE 34) registrada":"Factura registrada"); setAccion(null); await refrescarOCs([data.ocId]);
  };
  // Fase SII: nota de crédito como documento tributario propio (código de referencia 1/2/3).
  // Lo facturado lo recalcula la base con la regla del modelo tributario (una NC código 2 no cambia nada).
  const handleNotaCredito=async(data)=>{
    const t=session.access_token; const oc=ocs.find(o=>o.id===data.ocId);
    await ins("eventos_factura",t,{id:genId("evf"),oc_id:data.ocId,fecha:data.fecha,numero_factura:data.folio,monto:data.monto,
      tipo_dte:61,ref_tipo_dte:data.refTipoDte,ref_folio:data.refFolio,ref_codigo:data.refCodigo,ref_motivo:data.refMotivo,
      rut_receptor:oc?.rut_cliente||null,origen:"manual",creado_por:session.user.id});
    const efecto={1:"anula la factura",2:"corrige texto, sin efecto monetario",3:`corrige montos (${fmt.money(data.monto)})`}[data.refCodigo];
    await registrarCambio(t,{ocId:data.ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
      accion:"Nota de crédito registrada",campo:"documento_tributario",valorNuevo:`NC ${data.folio} → factura ${data.refFolio} · código ${data.refCodigo} · ${efecto}`});
    showToast(`NC ${data.folio} registrada · ${efecto}`); await refrescarOCs([data.ocId]);
  };
  // Fase 2 exentas: clasificación tributaria (la base valida permisos, respaldo y compatibilidad con los documentos SII).
  const tributario={
    historial:clasificaciones, cotizaciones:cotizacionesClasificadas,
    // Vendedor responsable (21/10/2026): cotizaciones adjudicadas vinculadas a una OC y transferencia controlada a la OC.
    cotizacionesConOC,
    transferirVendedor:async(cotId)=>{ const r=await rpcTransferirVendedor(session.access_token,cotId); showToast(r?.sin_cambios?"La OC ya tenía ese vendedor":`Vendedor asignado a la OC: ${r?.despues||""}`); await cargarTodo(); },
    solicitar:async(p)=>{ await solicitarClasificacion(session.access_token,p); showToast("Solicitud de clasificación tributaria enviada"); await cargarTodo(); },
    resolver:async(id,decision,obs)=>{ await resolverClasificacion(session.access_token,id,decision,obs); showToast(decision==="aprobar"?"Clasificación tributaria aprobada":"Solicitud rechazada"); await cargarTodo(); },
    anular:async(id)=>{ await anularSolicitud(session.access_token,id); showToast("Solicitud anulada"); await cargarTodo(); },
    heredar:async(ocId,proc)=>{ await heredarDeCotizacion(session.access_token,ocId,proc); showToast("Solicitud creada con la clasificación de la cotización (pendiente de aprobación)"); await cargarTodo(); },
    subirRespaldo:(ambito,id,archivo)=>subirRespaldo(session.access_token,ambito,id,archivo),
    abrirRespaldo:(ruta)=>abrirRespaldo(session.access_token,ruta),
  };
  const handlePagoCliente=async(data)=>{
    const t=session.access_token; const oc=ocs.find(o=>o.id===data.ocId);
    await ins("eventos_pago_cliente",t,{id:genId("evp"),oc_id:data.ocId,fecha:data.fecha,monto:data.monto,
      medio_pago:data.medioPago||"transferencia",cobrado_en_banco:data.cobradoEnBanco!==false,institucion:data.institucion||null,
      creado_por:session.user.id});
    await registrarCambio(t,{ocId:data.ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,
      usuarioNombre:perfil?.nombre,accion:"Pago de cliente registrado",campo:"monto_cobrado",valorNuevo:fmt.money(data.monto)});
    showToast("Pago registrado"); setAccion(null); await refrescarOCs([data.ocId],{dinero:true});
  };
  const handlePagoFin=async(data)=>{
    const t=session.access_token; const oc=data.ocId?ocs.find(o=>o.id===data.ocId):null;
    // Lo que cubre la OC se le asigna; si el pago es mayor, el resto queda como pago sin OC.
    let asignaciones=[];
    if(oc){
      const debe=deudaOC(oc);
      const asig=Math.min(data.monto,debe);
      if(asig>0) asignaciones=[{ocId:oc.id,monto:asig}];
    }
    await registrarPagoFinanciador(t,{financiadorId:data.financiadorId,fecha:data.fecha,monto:data.monto,origen:"pago_oc",asignaciones});
    showToast("Pago a financiador registrado"); setAccion(null); await refrescarOCs([data.ocId],{pagoFinSueltos:true,dinero:true});
  };
  const handleAjusteSaldo=async({financiadorId,fecha,montoAjuste,motivo})=>{
    const t=session.access_token;
    // El ajuste es dato fuente del saldo: la base lo suma al recalcular la deuda (Fase 4B).
    await ins("ajustes_saldo_financiador",t,{id:genId("ajf"),financiador_id:financiadorId,fecha,monto_ajuste:montoAjuste,motivo,creado_por:session.user.id});
    showToast("Saldo ajustado"); await cargarTodo();
  };
  const handleNuevoGasto=async(data)=>{
    const t=session.access_token;
    await ins("gastos_indirectos",t,{id:genId("gas"),categoria_id:data.categoriaId,subcategoria:data.subcategoria,monto:data.monto,mes:data.mes,anio:data.anio,fecha:data.fecha,detalle:data.detalle,creado_por:session.user.id});
    // El gasto "Impuesto SII" es solo la salida real de caja del período (mes/año).
    // NO escribe en iva_mensual: el IVA determinado (iva_ventas/iva_compras) se
    // registra únicamente desde el flujo de IVA de Vendedores. Así el gasto no puede
    // sumar ni duplicar el IVA que usa la comisión, sin importar el orden de registro.
    showToast("Gasto registrado"); await cargarTodo();
  };
  const handlePagoVendedorSimple=async(data)=>{
    // Una transferencia, dos componentes: comisión (hasta lo pendiente) + extra por gestión (el excedente del mismo período).
    let r;
    try{
      r=await registrarPagoVendedor({ins,upd,token:session.access_token,userId:session.user.id,id:data.id||genId("pv"),
        vendedorId:data.vendedorId,monto:data.monto,fecha:data.fecha,mes:data.mes,anio:data.anio,
        notas:[data.label,data.observacion?.trim(),data.avisoProvisoria].filter(Boolean).join(" · "),referencia:data.referencia,
        ocs,ivaMensual,pagosVendedor,cierres});
    }catch(e){
      if(esPagoDuplicado(e)){ showToast("Este pago ya estaba registrado: no se guardó dos veces"); await cargarTodo(); return; }
      throw e;
    }
    const extra=r.extraGestion>0?` · extra por gestión ${fmt.money(r.extraGestion)}`:"";
    showToast(r.completo?`Pago registrado · comisión ${fmt.money(r.pagoComision)}${extra} · período saldado${r.ocIds.length?` · ${r.ocIds.length} OC marcadas como pagadas`:""}`:`Pago parcial registrado · comisión ${fmt.money(r.pagoComision)} · pendiente ${fmt.money(r.pendiente)}`); await cargarTodo();
  };
  const handleAnularPagoVendedor=async(pago,motivo)=>{
    const r=await anularPagoVendedor({upd,token:session.access_token,pago,motivo,ocs,ivaMensual,pagosVendedor,cierres});
    showToast(`Pago anulado · queda guardado con su motivo${r.desmarcadas?` · ${r.desmarcadas} OC vuelven a comisión pendiente`:""}`); await cargarTodo();
  };
  // F29 del período — declaración (lib/ivaUnificado.js): guarda iva_mensual (comisión y F29). 13/11/2026: NO crea ni
  // modifica gastos; el pago al SII se registra aparte con handlePagoF29 (salida de caja «Impuesto SII»).
  const handleGuardarIva=async(data)=>{
    const t=session.access_token;
    const plan=planGuardarIva({data,gastos,ivaMensual});
    if(plan.iva.accion==="actualizar") await upd("iva_mensual",t,plan.iva.id,plan.iva.fila);
    else await ins("iva_mensual",t,{id:genId("iva"),...plan.iva.fila});
    showToast("F29 guardado · el pago se registra aparte, cuando esté hecho");
    await cargarTodo();
  };
  // Revisión de la comisión de una OC «Por revisar» (13/11/2026, solo administrador; la base lo exige). Queda registrado
  // quién y cuándo. conservar: sigue en su liquidación pagada · pagada: quedó cubierta (se marca pagada en su liquidación
  // original) · pendiente: no estaba pagada (entra en el cálculo de su liquidación original como saldo).
  const handleRevisarOC=async({ocId,numero_oc,resultado,mes,anio})=>{
    const t=session.access_token;
    const quien=perfil?.nombre||session.user.email||"administrador";
    const texto={conservar:"se mantiene en la liquidación pagada",pagada:`quedó cubierta en la liquidación de ${String(mes).padStart(2,"0")}/${anio}`,pendiente:`no estaba pagada: entra como saldo de ${String(mes).padStart(2,"0")}/${anio}`}[resultado];
    await upd("ordenes_compra_v2",t,ocId,{comision_revision:"revisada",comision_revision_motivo:`Revisada el ${hoyChile()} por ${quien}: ${texto}`,...(resultado==="pagada"?{vendedor_pagado:true}:{})});
    showToast(`OC ${numero_oc} revisada: ${texto}`);
    await cargarTodo();
  };
  // Pago realizado del F29: un gasto «Impuesto SII» del período, con monto y fecha reales. El id lo fija el formulario
  // al abrirse: un segundo envío choca con la clave primaria y no se registra dos veces.
  const handlePagoF29=async({id,anio,mes,monto,fecha})=>{
    const t=session.access_token;
    const plan=planPagoF29({id,anio,mes,monto,fecha,gastos,ivaMensual,hoy:hoyChile()});
    if(plan.error){ if(plan.duplicado){ showToast(plan.error); await cargarTodo(); return; } throw new Error(plan.error); }
    try{ await ins("gastos_indirectos",t,{...plan.fila,creado_por:session.user.id}); }
    catch(e){ if(esPagoDuplicado(e)){ showToast("Este pago ya estaba registrado: no se guardó dos veces"); await cargarTodo(); return; } throw e; }
    showToast(`Pago del F29 registrado en Gastos › Impuesto SII · saldo pendiente ${fmt.money(plan.pendienteDespues)}`);
    await cargarTodo();
  };
  const handleChangeRol=async(uid,rol)=>{ try{ await updRol(session.access_token,uid,rol); showToast("Rol actualizado"); }catch(e){ showToast(e.message,"error"); } await cargarTodo(); };
  const handleGuardarLink=async(ocId,{descripcion,url,orden,direccion_entrega,cantidad,precio_compra,precio_venta,origen},oc)=>{
    const t=session.access_token;
    await ins("oc_productos_link",t,{id:genId("lnk"),oc_id:ocId,descripcion,url,orden,
      direccion_entrega:direccion_entrega||null,cantidad:cantidad??null,
      precio_compra:precio_compra??null,precio_venta:precio_venta??null,
      origen:origen||"compra",creado_por:session.user.id});
    await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
      accion:"Producto agregado",campo:"producto",valorNuevo:descripcion});
    showToast("Producto agregado"); await refrescarOCs([ocId]);
  };
  const handleEliminarLink=async(linkId,oc)=>{
    const t=session.access_token;
    const l=(oc?.oc_productos_link||[]).find(x=>x.id===linkId);
    // 15/10/2026: una línea de una compra confirmada no se elimina suelta (cambiaría lo comprado sin corregir la compra).
    const prot=l&&filaProtegida(l,oc);
    if(prot){ showToast(`Esta línea pertenece a la compra confirmada (Pedido ${prot.clave}). Usa «Corregir compra».`,"error"); return false; }
    // Fase 4A: el historial y la recarga solo después de confirmar que la base eliminó el producto.
    try{ await delConfirmado("oc_productos_link",t,linkId); }
    catch(e){ showToast(e.message,"error"); await refrescarOCs([oc?.id]); return false; }
    if(oc) await registrarCambio(t,{ocId:oc.id,ocNumero:oc.numero_oc,usuarioId:perfil?.id,
      usuarioNombre:perfil?.nombre,accion:"Producto eliminado",campo:"producto",
      valorAnterior:l?.descripcion||""}).catch(()=>{});
    showToast("Producto eliminado"); await refrescarOCs([oc?.id]); return true;
  };
  // Valor legible para el historial de productos.
  const valorProducto=(campo,v)=>{
    if(campo==="dirección") return v?String(v):"(la de la OC)";
    if(campo==="link") return v&&v!=="sin-link"?String(v):"(sin link)";
    if(campo==="precio de compra"||campo==="precio de venta") return v===null||v===undefined||v===""?"—":fmt.money(v);
    return v===null||v===undefined||v===""?"—":String(v);
  };
  // Fase 4A: edición PARCIAL. Solo se guardan los campos que vienen y que cambiaron de verdad;
  // los que no vienen (por ejemplo, al repartir la inversión) jamás se borran. El historial
  // registra únicamente los cambios reales.
  const handleEditarLink=async(linkId,campos,oc)=>{
    const t=session.access_token;
    const antes=(oc?.oc_productos_link||[]).find(x=>x.id===linkId)||{};
    const prot=filaProtegida(antes,oc);
    if(prot){ showToast(`Esta línea pertenece a la compra confirmada (Pedido ${prot.clave}). Usa «Corregir compra».`,"error"); return; }
    const {patch,cambios}=cambiosProducto(antes,campos||{});
    if(!Object.keys(patch).length){ showToast("Sin cambios en el producto"); return; }
    if("direccion_entrega" in patch) patch.direccion_entrega=patch.direccion_entrega||null;
    try{ await upd("oc_productos_link",t,linkId,patch); }
    catch(e){ showToast(`No se pudo guardar el producto (${e.message||"error"})`,"error"); return; }
    if(oc){
      for(const c of cambios){
        await registrarCambio(t,{ocId:oc.id,ocNumero:oc.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
          accion:c.accion,campo:c.campo,valorAnterior:valorProducto(c.campo,c.anterior),valorNuevo:valorProducto(c.campo,c.nuevo)});
      }
    }
    showToast("Producto actualizado"); await refrescarOCs([oc?.id]);
  };
  // Repartir la inversión total entre los productos comprados: cambia SOLO el precio de compra
  // de cada línea (cantidad, precio de venta, dirección, link y descripción no se tocan) y deja
  // un único registro en el historial.
  const handleRepartirInversion=async(oc,asignaciones,total)=>{
    const t=session.access_token;
    const lineas=oc?.oc_productos_link||[];
    let n=0;
    try{
      for(const a of (asignaciones||[])){
        const antes=lineas.find(l=>l.id===a.id);
        if(!antes||filaProtegida(antes,oc)||Number(antes.precio_compra)===Number(a.precio_compra)) continue;   // compras confirmadas: no se reparten
        await upd("oc_productos_link",t,a.id,{precio_compra:a.precio_compra});
        n++;
      }
      if(n>0) await registrarCambio(t,{ocId:oc.id,ocNumero:oc.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
        accion:`Inversión repartida entre ${(asignaciones||[]).length} productos comprados`,campo:"precio de compra",valorNuevo:`${fmt.money(total)} en total`});
      showToast(n>0?`Inversión repartida · ${n} producto${n!==1?"s":""} actualizado${n!==1?"s":""}`:"Sin cambios: los precios ya estaban así");
    }catch(e){ showToast(`No se pudo terminar el reparto (${e.message||"error"}). Revise los precios de compra.`,"error"); }
    await refrescarOCs([oc?.id]);
  };

  // ─── Traer fecha y datos reales desde Mercado Público ────────
  const handleSincronizarFecha=async(oc)=>{
    const t=session.access_token;
    try{
      const r=await fetch(`/api/oc?codigo=${encodeURIComponent(oc.numero_oc)}`);
      const j=await r.json().catch(()=>null);
      const res=resultadoConsultaMP(r.status,j);
      if(res.tipo==="no_disponible"){ showToast("Mercado Público no tiene esta OC (código inexistente o aún no publicada). No se cambió nada.","error"); return; }
      if(res.tipo!=="ok"){ showToast(`${res.mensaje} No se cambió nada.`,"error"); return; }
      const d=res.oc;
      // Se prioriza fecha_envio (la que Mercado Público muestra en pantalla
      // junto al código) sobre fecha_creacion (la del proceso interno).
      const fechaHoraMP=d.fecha_envio||d.fecha_creacion||"";
      const fechaMP=String(fechaHoraMP).slice(0,10);

      // Fase 4A: la fecha de la OC vive en fecha_emision_mp. La fecha real de compra
      // (evento de compra) es un dato de BFK y Mercado Público nunca la reemplaza.
      const fechaAntes=String(oc.fecha_emision_mp||"").slice(0,10);
      // Fase 4C: los datos ingresados a mano (cliente, contacto, correo…) no se pisan: solo se completa lo vacío.
      await upd("ordenes_compra_v2",t,oc.id,cambiosOCDesdeMP(oc,d));
      await aplicarProductosMP(oc,d.productos);
      await guardarFotoMP(oc.id,d);
      if(fechaMP&&fechaMP!==fechaAntes){
        await registrarCambio(t,{ocId:oc.id,ocNumero:oc.numero_oc,usuarioId:perfil?.id,
          usuarioNombre:perfil?.nombre,accion:"Fecha de la OC actualizada desde Mercado Público",
          campo:"fecha de la OC",valorAnterior:fechaAntes||"—",valorNuevo:fechaMP});
      }

      const avisoEstado=res.estado.tipo==="cancelada"?" · ⚠ figura CANCELADA en Mercado Público":res.estado.tipo==="sin_aceptar"?" · ⚠ todavía no aceptada en Mercado Público":"";
      showToast(`${fechaMP?`Actualizado · fecha de la OC ${fmt.date(fechaMP)} (la fecha de compra no se modifica)`:"Datos actualizados"}${avisoEstado}`,avisoEstado?"error":undefined);
      await cargarTodo();
    }catch{ showToast("No se pudo consultar Mercado Público","error"); }
  };

  // ─── HANDLERS MULTIUSUARIO ────────────────────
  const handleAsignarResponsable=async(ocId,etapa,usuarioId)=>{
    const t=session.access_token;
    const oc=ocs.find(o=>o.id===ocId);
    const existente=(oc?.oc_responsables||[]).find(r=>r.etapa===etapa);
    if(!usuarioId){
      if(existente){
        try{ await delConfirmado("oc_responsables",t,existente.id); }
        catch(e){ showToast(e.message,"error"); await refrescarOCs([ocId]); return; }
      }
    } else {
      const p=perfiles.find(x=>x.id===usuarioId);
      const datos={oc_id:ocId,etapa,usuario_id:usuarioId,usuario_nombre:p?.nombre||"",asignado_por:session.user.id};
      if(existente) await upd("oc_responsables",t,existente.id,datos);
      else await ins("oc_responsables",t,{id:genId("resp"),...datos});
      try{ await crearNotificacion(t,{usuarioId,tipo:"asignacion",ocId,ocNumero:oc?.numero_oc,mensaje:`Te asignaron la etapa ${etapa} de la OC ${oc?.numero_oc}`}); }catch{}
    }
    await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil.id,usuarioNombre:perfil.nombre,accion:`Responsable de ${etapa}`,campo:"responsable",valorAnterior:existente?.usuario_nombre||"—",valorNuevo:perfiles.find(x=>x.id===usuarioId)?.nombre||"—"});
    showToast("Responsable actualizado"); await refrescarOCs([ocId]);
  };
  const handleGuardarPostventa=async(d)=>{
    const t=session.access_token;
    const oc=ocs.find(o=>o.id===d.ocId);
    const lista=oc?.eventos_postventa||[];
    const previo=d.id?lista.find(e=>e.id===d.id):null;
    const fila={oc_id:d.ocId,fecha:d.fecha,tipo:d.tipo,descripcion:d.descripcion,estado:d.estado,
      solucion:d.solucion,fecha_resolucion:d.fecha_resolucion,
      costo_extra:d.costo_extra||0,detalle_costo:d.detalle_costo||null};
    const cerradoAntes=previo?previo.estado==="resuelto":false, cerradoAhora=d.estado==="resuelto";
    // Qué pasó: creado / cerrado / reabierto / editado (solo si hubo cambios reales)
    let accion="Incidente creado", cambios=[];
    if(previo){
      const campos=[["tipo","tipo"],["fecha","fecha del reclamo"],["descripcion","descripción"],["solucion","solución"],["costo_extra","costo extra"],["detalle_costo","detalle del costo"]];
      cambios=campos.filter(([k])=>String(previo[k]??"")!==String(fila[k]??"")).map(([,n])=>n);
      if(!cerradoAntes&&cerradoAhora) accion="Incidente cerrado";
      else if(cerradoAntes&&!cerradoAhora) accion="Incidente reabierto";
      else if(cambios.length) accion="Incidente editado";
      else { showToast("Sin cambios en el incidente"); return; }
    }
    if(d.id) await upd("eventos_postventa",t,d.id,fila);
    else await ins("eventos_postventa",t,{id:genId("pv"),...fila,creado_por:session.user.id});
    // El estado de la OC considera TODOS sus incidentes: queda "resuelta" solo si ninguno sigue abierto.
    const otrosAbiertos=lista.filter(e=>e.id!==d.id&&e.estado!=="resuelto").length;
    await upd("ordenes_compra_v2",t,d.ocId,{estado_postventa:(!cerradoAhora||otrosAbiertos>0)?"con_incidencia":"resuelta"});
    const tipoTxt={falla:"Falla del producto",faltante:"Faltante",cambio:"Cambio / reposición",devolucion:"Devolución",otro:"Otro"}[d.tipo]||d.tipo;
    // Referencia estable (no depende de la numeración visual): tipo + fecha del reclamo, dentro de la OC del registro.
    const ident=`${tipoTxt} · reclamo del ${fmt.date(d.fecha)}`;
    await registrarCambio(t,{ocId:d.ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,accion,campo:"incidente",
      valorNuevo:accion==="Incidente editado"?`${ident} (cambió: ${cambios.join(", ")})`:accion==="Incidente cerrado"&&d.solucion?`${ident} · cierre: ${String(d.solucion).slice(0,80)}`:ident});
    showToast(accion==="Incidente cerrado"?"Incidente cerrado":accion==="Incidente reabierto"?"Incidente reabierto":accion==="Incidente editado"?"Incidente actualizado":(Number(d.costo_extra)>0?`Incidente registrado · ${fmt.money(d.costo_extra)} de costo extra`:"Incidente registrado")); await refrescarOCs([d.ocId]);
  };
  const handleMarcarFecha=async(codigoOC,fecha)=>{
    const t=session.access_token;
    const oc=buscarOCPorCodigo(codigoOC,[ocs]);
    if(!oc) throw new Error(`No se encontró la OC "${codigoOC}"`);
    const evC=(oc.eventos_compra||[])[0];
    // Fase 4A: fijar una fecha NUNCA crea un evento de compra. La entrega estimada vive en la compra:
    // si la OC aún no tiene compra registrada, primero se registra la compra (ahí va la entrega estimada).
    if(!evC) throw new Error(`La OC ${oc.numero_oc} no tiene compra registrada. Registra primero la compra (en Compras › la OC › Registrar compra) e indica ahí la entrega estimada.`);
    await upd("eventos_compra",t,evC.id,{fecha_entrega_estimada:fecha});
    await registrarCambio(t,{ocId:oc.id,ocNumero:oc.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
      accion:"Entrega estimada marcada en la Agenda",campo:"entrega estimada",
      valorAnterior:evC.fecha_entrega_estimada?String(evC.fecha_entrega_estimada).slice(0,10):"—",valorNuevo:fecha}).catch(()=>{});
    showToast(`Entrega estimada de ${oc.numero_oc} marcada para ${fmt.date(fecha)}`);
    await cargarTodo();
  };

  // Fase 4A: primero se confirma que la base eliminó el registro; solo entonces se ajustan estados.
  // Fase 4B: compras y pagos al financiador se eliminan con una operación atómica de la base, y en todos
  // los casos los totales (costo, monto pagado, deuda, facturado, cobrado y sus estados) los recalcula la base.
  const handleEliminarEvento=async(tabla, eventoId, ocId, etapaKey)=>{
    const t=session.access_token;
    const oc=ocs.find(o=>o.id===ocId);
    const ev=(oc?.[tabla]||[]).find(e=>e.id===eventoId);
    if(tabla==="eventos_compra"&&esEventoDePedido(ev)){ showToast("Esta compra se registró desde una cotización: anúlala con «Corregir compra» (elimina también sus productos).","error"); return; }

    if(tabla==="eventos_compra"||tabla==="eventos_pago_financiamiento"){
      try{ tabla==="eventos_compra" ? await eliminarCompraOC(t,eventoId) : await eliminarPagoFinanciador(t,eventoId); }
      catch(e){ showToast(e.message,"error"); await refrescarOCs([ocId],{pagoFinSueltos:true,dinero:true}); return false; }
      showToast(tabla==="eventos_compra"?"Compra eliminada · costo y deuda recalculados":"Pago eliminado · monto pagado y deuda recalculados");
      await refrescarOCs([ocId],{pagoFinSueltos:true,dinero:true}); return true;
    }

    try{ await delConfirmado(tabla,t,eventoId); }
    catch(e){ showToast(e.message,"error"); await refrescarOCs([ocId],{pagoFinSueltos:true,dinero:true}); return false; }

    try{
      if(tabla==="eventos_entrega"){
        // Si quedan otras entregas registradas, la OC sigue entregada.
        const quedan=(oc?.eventos_entrega||[]).filter(e=>e.id!==eventoId).length;
        if(!quedan) await upd("ordenes_compra_v2",t,ocId,{estado_entrega:"pendiente"});
      }
      if(tabla==="eventos_postventa"){
        // El estado de post-venta de la OC se recalcula con los incidentes que quedan.
        const restantes=(oc?.eventos_postventa||[]).filter(e=>e.id!==eventoId);
        const estado=!restantes.length?"sin_incidencias":restantes.some(e=>e.estado!=="resuelto")?"con_incidencia":"resuelta";
        await upd("ordenes_compra_v2",t,ocId,{estado_postventa:estado});
      }
      await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,
        usuarioNombre:perfil?.nombre,accion:`Eliminó registro de ${etapaKey}`,campo:etapaKey,
        valorAnterior:[ev?.fecha?String(ev.fecha).slice(0,10):null,(ev?.monto??ev?.costo_compra)!=null?fmt.money(ev?.monto??ev?.costo_compra):null].filter(Boolean).join(" · ")||null});
      showToast(tabla==="eventos_pago_cliente"?"Cobro eliminado · cobrado y estado recalculados":"Registro eliminado");
    }catch(e){
      showToast(`El registro se eliminó, pero no se pudo completar la corrección (${e.message||"error"}). Revise la OC.`,"error");
    }
    await refrescarOCs([ocId],{pagoFinSueltos:true,dinero:true}); return true;
  };

  const handleEliminarFactura=async(ocId, facturaId)=>{
    const t=session.access_token;
    const oc=ocs.find(o=>o.id===ocId);
    const ev=(oc?.eventos_factura||[]).find(f=>f.id===facturaId);

    // Fase 4A: solo con el borrado confirmado por la base se corrigen los montos.
    try{ await delConfirmado("eventos_factura",t,facturaId); }
    catch(e){ showToast(e.message,"error"); await refrescarOCs([ocId]); return false; }

    // Fase 4B: lo facturado (solo facturas vigentes), el estado de la factura y el de cobro los recalcula la base.
    try{
      await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,
        usuarioNombre:perfil?.nombre,accion:`Eliminó factura N°${ev?.numero_factura||""}`});
      showToast("Factura eliminada · facturado y cobro recalculados");
    }catch(e){
      showToast(`La factura se eliminó, pero no se pudo registrar en el historial (${e.message||"error"}).`,"error");
    }
    await refrescarOCs([ocId]); return true;
  };

  // Archivar reemplaza a la eliminación física: no borra eventos, historial ni datos, y no toca saldos.
  // La OC queda fuera de la operación normal y se consulta/restaura desde Administración.
  const handleArchivarOC=async(ocId,motivo)=>{
    const oc=ocs.find(o=>o.id===ocId);
    try{ await rpcArchivarOC(session.access_token,ocId,motivo); }
    catch(e){ showToast("No se pudo archivar: "+(e.message||"error")); return; }
    showToast(`OC ${oc?.numero_oc||""} archivada · puede restaurarla desde Administración`);
    await cargarTodo();
  };
  // Eliminación definitiva (solo admin): la base valida, elimina en una transacción y deja la auditoría; aquí se recarga todo.
  const handleOCEliminada=async(oc)=>{
    setEliminandoOC(null); setEliminacionesVersion(v=>v+1);
    showToast(`OC ${oc?.numero_oc||""} eliminada definitivamente · queda registrada en Administración › OCs archivadas`);
    await cargarTodo();
  };
  const handleRestaurarOC=async(ocId)=>{
    const oc=ocsArchivadas.find(o=>o.id===ocId);
    try{ await rpcRestaurarOC(session.access_token,ocId); }
    catch(e){ showToast("No se pudo restaurar: "+(e.message||"error")); return; }
    showToast(`OC ${oc?.numero_oc||""} restaurada`);
    await cargarTodo();
  };

  const handleAgregarComentario=async(ocId,texto)=>{
    const t=session.access_token;
    const oc=ocs.find(o=>o.id===ocId);
    await ins("oc_comentarios",t,{id:genId("cmt"),oc_id:ocId,usuario_id:perfil.id,usuario_nombre:perfil.nombre,texto});
    await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil.id,usuarioNombre:perfil.nombre,accion:"Comentario agregado"});
    await refrescarOCs([ocId]);
  };
  const handleEliminarComentario=async(comentarioId)=>{
    try{ await delConfirmado("oc_comentarios",session.access_token,comentarioId); showToast("Nota eliminada"); }
    catch(e){ showToast(e.message,"error"); }
    await refrescarOCs([ocDeComentario(comentarioId)]);
  };
  // Pendiente ⇄ gestionado (solo el estado en BFK; el correo original no se toca).
  const handleMarcarCorreo=async(id,estado)=>{
    try{
      const fila=await rpcMarcarCorreo(session.access_token,id,estado);
      setCorreosBfk(prev=>reemplazarCorreo(prev,fila));
      showToast(estado==="gestionado"?"Correo marcado como gestionado":"Correo pendiente otra vez");
    }catch(e){ showToast(e.message,"error"); }
  };
  const handleMarcarNotificacionesLeidas=async()=>{
    const t=session.access_token;
    const noLeidas=notificaciones.filter(n=>!n.leida);
    await Promise.all(noLeidas.map(n=>upd("notificaciones",t,n.id,{leida:true})));
    setNotificaciones(prev=>prev.map(n=>({...n,leida:true})));
  };

  const handleEntidadesImportadas=async(res)=>{
    showToast(`Entidades importadas: ${res.creadas} nuevas · ${res.actualizadas} actualizadas`);
    await cargarTodo();
  };
  const handleGuardarDatosOC=async(ocId,{numeroOc,resincronizar,cliente,entidad,comuna,contacto,rutCliente,correo,fechaOC,vendedorId,ventaPropia})=>{
    const t=session.access_token;
    const oc=ocs.find(o=>o.id===ocId);
    const cambiaCodigo=!!numeroOc&&numeroOc!==oc?.numero_oc;

    // Código repetido: misma clave que el índice único de la base, entre activas y archivadas (excluye esta OC).
    if(cambiaCodigo&&normalizarCodigoOC(numeroOc)!==normalizarCodigoOC(oc?.numero_oc)){
      const dup=buscarDuplicadoOC(numeroOc,ocId);
      if(dup) throw new Error(mensajeDuplicado(dup));
    }
    // Fecha de la OC (Fase 4A): es fecha_emision_mp. Solo se edita a mano si la OC no viene de
    // Mercado Público; la fecha real de compra se corrige en la etapa Compra, nunca desde aquí.
    const editaFechaOC=fechaOC!==undefined&&fechaOCEditable(oc);
    const fechaOCAntes=String(oc?.fecha_emision_mp||"").slice(0,10);
    const fechaOCNueva=editaFechaOC?(fechaOC||null):undefined;
    const vendedorFinal=vendedorId!==undefined?(vendedorId||null):(oc?.vendedor_id||null);

    try{
      await upd("ordenes_compra_v2",t,ocId,{...(numeroOc?{numero_oc:numeroOc}:{}),cliente,entidad,comuna,contacto,rut_cliente:rutCliente,correo_cliente:correo,
        ...(vendedorId!==undefined?{vendedor_id:vendedorFinal}:{}),
        ...(editaFechaOC?{fecha_emision_mp:fechaOCNueva}:{}),
        ultimo_editor:session.user.id,ultima_edicion:new Date().toISOString()});
    }catch(e){
      if(esErrorDuplicado(e)) throw new Error(`Ya existe otra OC con el código ${numeroOc}.`);
      throw e;
    }

    // Historial (después de guardar, para no registrar cambios que no ocurrieron)
    if(cambiaCodigo){
      await registrarCambio(t,{ocId,ocNumero:numeroOc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
        accion:"Código de OC corregido",campo:"numero_oc",
        valorAnterior:oc?.numero_oc,valorNuevo:numeroOc});
    }
    // Igual con el vendedor: importa quedar con el rastro de quién lo cambió
    if(vendedorId!==undefined&&vendedorFinal!==(oc?.vendedor_id||null)){
      await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
        accion:"Vendedor corregido",campo:"vendedor_id",
        valorAnterior:oc?.vendedor_id||"(sin asignar)",valorNuevo:vendedorFinal||"(sin asignar)"});
    }
    if(editaFechaOC&&(fechaOCNueva||"")!==fechaOCAntes){
      await registrarCambio(t,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
        accion:"Fecha de la OC corregida",campo:"fecha de la OC",
        valorAnterior:fechaOCAntes||"—",valorNuevo:fechaOCNueva||"—"});
    }

    // Volver a traer los datos con el código corregido (la fecha de compra no se toca)
    let aviso=null;   // {msg,tipo}: un solo mensaje final, para que no lo tape el siguiente
    // Venta propia (Fase 4B): es un cambio de financiamiento; lo hace la base (deuda y etapa se recalculan solas).
    const ventaPropiaFinal=ventaPropia!==undefined?!!(vendedorFinal&&ventaPropia):!!oc?.es_venta_propia;
    if(ventaPropiaFinal!==!!oc?.es_venta_propia){
      try{
        await cambiarFinanciamientoOC(t,{ocId,financiadorId:oc?.financiador_id||null,
          tipo:ventaPropiaFinal?"venta_propia":(esFondosPropios(financiadores.find(f=>f.id===oc?.financiador_id))?"fondos_propios":"externo")});
      }catch(e){ aviso={msg:`Datos guardados, pero no se cambió la venta propia: ${e.message}`,tipo:"error"}; }
    }
    if(resincronizar&&numeroOc){
      try{
        const r=await fetch(`/api/oc?codigo=${encodeURIComponent(numeroOc)}`);
        const j=await r.json().catch(()=>null);
        const res=resultadoConsultaMP(r.status,j);
        if(res.tipo==="ok"){
          const d=res.oc;
          const fechaHoraMP=d.fecha_envio||d.fecha_creacion||"";
          await upd("ordenes_compra_v2",t,ocId,{
            cliente:d.cliente||cliente, entidad:d.entidad||entidad,
            rut_cliente:d.rut_cliente||rutCliente, comuna:d.comuna||comuna,
            contacto:contacto||d.contacto||"", correo_cliente:correo||d.correo_cliente||"",   // lo escrito en la OC no se reemplaza
            monto_total:d.monto_total||oc?.monto_total, tipo_despacho:d.tipo_despacho||"",
            ...(fechaHoraMP?{fecha_emision_mp:String(fechaHoraMP).slice(0,10),fecha_hora_emision_mp:fechaHoraMP}:{}),
            dias_pago:d.dias_pago||30, sync_pendiente:false, no_en_mp:false});
          aviso=res.estado.tipo==="cancelada"?{msg:"Datos actualizados desde Mercado Público · ⚠ figura CANCELADA en MP",tipo:"error"}:{msg:"Datos actualizados desde Mercado Público"};
        } else if(res.tipo==="no_disponible"){
          aviso={msg:"Código guardado, pero Mercado Público no tiene esa OC (código inexistente o aún no publicada)",tipo:"error"};
        } else {
          aviso={msg:`Código guardado, pero ${res.mensaje}`,tipo:"error"};
        }
      }catch{ aviso={msg:"Código guardado, pero no se pudo consultar Mercado Público",tipo:"error"}; }
    }
    if (rutCliente?.trim()) {
      try {
        await alimentarCatalogoDesdeOC({ catalogo: entidadesCatalogo, token: session.access_token, usuarioId: session.user.id, rut: rutCliente,
          datos: { nombre_entidad: entidad||cliente||"", comuna: comuna||"", contacto: contacto||"", correo: correo||"" } });
      } catch {}
      const avisoCI=await conciliarContactos(t,ocId,resincronizar?"mp":"oc");
      if(avisoCI) aviso={msg:`${aviso?.msg||"Datos actualizados"} · ${avisoCI}`,tipo:"error"};
    }
    showToast(aviso?.msg||"Datos actualizados",aviso?.tipo); await cargarTodo();
  };
  // Corrección de eventos (Fase 4B): compras y pagos al financiador con operaciones atómicas de la base; facturas,
  // cobros y entregas actualizan solo el evento. En todos los casos los totales los recalcula la base.
  const handleEditarEvento=async(oc, tabla, eventoOriginal, cambios)=>{
    const t=session.access_token;
    if (tabla==="eventos_compra"&&esEventoDePedido(eventoOriginal)) throw new Error("Esta compra se registró desde una cotización: corrígela con «Corregir compra» para mantener productos, costo y deuda coherentes.");
    if (tabla==="eventos_compra") {
      await editarCompraOC(t,{eventoId:eventoOriginal.id,fecha:cambios.fecha??eventoOriginal.fecha,
        costo:cambios.costo_compra??eventoOriginal.costo_compra,montoVenta:cambios.monto_venta??null});
    } else if (tabla==="eventos_pago_financiamiento") {
      await editarPagoFinanciador(t,{eventoId:eventoOriginal.id,fecha:cambios.fecha??eventoOriginal.fecha,monto:cambios.monto??eventoOriginal.monto});
    } else {
      // Fase 3: en una factura exenta (DTE 34) el monto exento sigue al monto y el IVA de venta queda en $0.
      if(tabla==="eventos_factura"&&Number(eventoOriginal.tipo_dte)===34&&cambios.monto!=null) cambios={...cambios,monto_exento:Number(cambios.monto)||0,monto_iva:0};
      const filas=await upd(tabla, t, eventoOriginal.id, cambios);
      if(!Array.isArray(filas)||!filas.length) throw new Error("La base no guardó la corrección (sin permiso o el registro ya no existe). No se modificó nada.");
      const nombre={eventos_factura:"Factura corregida",eventos_pago_cliente:"Cobro corregido",eventos_entrega:"Entrega corregida"}[tabla];
      if(nombre){
        const antes=[eventoOriginal.fecha?String(eventoOriginal.fecha).slice(0,10):null,eventoOriginal.monto!=null?fmt.money(eventoOriginal.monto):null].filter(Boolean).join(" · ");
        const despues=[cambios.fecha?String(cambios.fecha).slice(0,10):null,cambios.monto!=null?fmt.money(cambios.monto):null].filter(Boolean).join(" · ");
        try{ await registrarCambio(t,{ocId:oc.id,ocNumero:oc.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,accion:nombre,campo:tabla,valorAnterior:antes||null,valorNuevo:despues||null}); }catch{}
      }
    }
    showToast("Evento corregido · totales recalculados por la base"); await refrescarOCs([oc?.id],{pagoFinSueltos:true,dinero:true});
  };
  // Vendedor y financiador de la OC (ficha): la base valida y deja el historial. No toca pagos ni comisiones ya realizadas.
  const handleAsignarVendedor=async(ocId,vendedorId)=>{
    const r=await rpcAsignarVendedor(session.access_token,ocId,vendedorId);
    showToast(r?.sin_cambios?"Sin cambios en el vendedor":`Vendedor: ${r?.despues||"Sin definir"}`); await refrescarOCs([ocId]);
  };
  const handleAsignarFinanciador=async(ocId,financiadorId)=>{
    const r=await rpcAsignarFinanciador(session.access_token,ocId,financiadorId);
    showToast(r?.sin_cambios?"Sin cambios en el financiador":`Financiador: ${r?.despues||"Sin definir"} · deuda recalculada por la base`); await refrescarOCs([ocId]);
  };
  // Cambio de financiamiento de una OC (M2): financiador externo, fondos propios o venta propia.
  const handleCambiarFinanciamiento=async(oc,{tipo,financiadorId})=>{
    const r=await cambiarFinanciamientoOC(session.access_token,{ocId:oc.id,tipo,financiadorId});
    showToast(r?.sin_cambios?"Sin cambios en el financiamiento":`Financiamiento actualizado${r?.despues?`: ${r.despues}`:""} · deuda recalculada por la base`); await refrescarOCs([oc?.id]);
  };
  // ─── CONTACTOS INSTITUCIONALES (21/10/2026) ─────────────────────────
  // Contactos institucionales a pedido (fase 1 de consumo): se descargan la primera vez que algo los muestra.
  const asegurarContactos=()=>{
    if(!ciDisponible.current||datosRef.current.contactosInst!==null) return Promise.resolve();
    if(!ciCargando.current) ciCargando.current=recargarContactos().catch(()=>{}).finally(()=>{ ciCargando.current=null; });
    return ciCargando.current;
  };
  const recargarContactos=async()=>{
    const t=sesionRef.current?.access_token||session.access_token;
    const [c,v]=await Promise.all([sel("contactos_institucionales",t,"&order=rut_clave").catch(()=>null),sel("contactos_institucionales_oc",t).catch(()=>[])]);
    if(Array.isArray(c)) setContactosInst(c); if(Array.isArray(v)) setVinculosInst(v);
  };
  const ctxContactos=useMemo(()=>({
    disponible:Array.isArray(contactosInst), contactos:contactosInst||[], vinculos:vinculosInst, asegurar:asegurarContactos,
    numeroOC:(id)=>[...ocs,...ocsArchivadas].find(o=>o.id===id)?.numero_oc||id,
    esAdmin:perfil?.rol==="admin",
    guardar:async({id,rut,datos,ocId})=>{ const r=await rpcGuardarContacto(session.access_token,{id,rut,datos,ocId}); await recargarContactos();
      showToast(r?.propuesta?"Propuesta enviada: el administrador debe aprobarla":"Contacto guardado"); },
    resolverPropuesta:async(id,aprobar)=>{ await rpcResolverPropuesta(session.access_token,id,aprobar); await recargarContactos(); showToast(aprobar?"Actualización aprobada":"Propuesta rechazada"); },
    fusionar:async(conservar,absorber,motivo)=>{ await rpcFusionarContactos(session.access_token,conservar,absorber,motivo); await recargarContactos(); showToast("Contactos fusionados: el absorbido quedó como obsoleto"); },
    resolver:async(id,decision,motivo)=>{ await rpcResolverContacto(session.access_token,id,decision,motivo); await recargarContactos();
      showToast(decision==="reemplaza"?"Correo actualizado: el anterior quedó como obsoleto":decision==="adicional"?"Contacto confirmado":"Contacto descartado"); },
    obsoleto:async(id,motivo)=>{ await rpcContactoObsoleto(session.access_token,id,motivo); await recargarContactos(); showToast("Contacto marcado como obsoleto"); },
    cargarHistorial:(id)=>sel("contactos_institucionales_historial",session.access_token,`&contacto_id=eq.${id}&order=creado_en.desc&limit=50`),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }),[contactosInst,vinculosInst,ocs,ocsArchivadas,session,perfil]);

  const handleGuardarContacto=async({rut,nombreCliente,correo})=>{
    try { await ins("contactos_cobranza",session.access_token,{id:genId("cob"),rut,nombre_cliente:nombreCliente,correo,creado_por:session.user.id}); await cargarTodo(); }
    catch(e){ /* si ya existe el RUT (unique), no es un error fatal */ }
  };
  // Trazabilidad uniforme de correos: una entrada en historial_cambios SOLO cuando el usuario confirma que envió
  // el correo (abrir Gmail o la app de correo no registra nada). No guarda el cuerpo del correo.
  const registrarCorreoOC=async({ocId,tipo,detalle,correo})=>{
    const oc=ocs.find(o=>o.id===ocId);
    try{
      await registrarCambio(session.access_token,{ocId,ocNumero:oc?.numero_oc,usuarioId:perfil?.id,usuarioNombre:perfil?.nombre,
        accion:`Correo enviado (confirmado por el usuario): ${tipo}${detalle?` · ${detalle}`:""}`,campo:"destinatario",valorNuevo:correo});
    }catch{}
  };
  const handleCorreoOC=async(data)=>{
    await registrarCorreoOC(data);
    // Centro de Acciones: una entrega fallida registrada (lugar y motivo reales) genera UNA acción «Reprogramar entrega fallida»
    // por OC; un nuevo intento se anota en la misma. Se resuelve sola al registrar la entrega.
    if(data.tipo==="entrega fallida"&&accionesBD.current&&String(data.motivo||"").trim()){
      try{ const r=await rpcAcciones(session.access_token,"acc_registrar_entrega_fallida",{p_oc_id:data.ocId,p_lugar:data.lugar||null,p_motivo:data.motivo});
        showToast(r?.nueva?"Envío registrado · acción «Reprogramar entrega fallida» creada":"Envío registrado · anotado en la acción de entrega fallida ya abierta"); }
      catch(e){ showToast(`Envío registrado, pero no se creó la acción: ${e.message}`,"error"); }
      await refrescarOCs([data.ocId]); await sincronizarAcciones(); return;
    }
    showToast(`Envío registrado (confirmado por el usuario): ${data.tipo}`); await refrescarOCs([data.ocId]);
  };
  const handleEnviarReclamo=async({correo,cc,asunto,cuerpo,ocId,rut,tipo,detalle})=>{
    const ccLimpio=(cc||"").split(",").map(s=>s.trim()).filter(Boolean).join(",");
    const ahora=new Date().toISOString();
    const t=session.access_token;
    const oc=ocs.find(o=>o.id===ocId);
    try {
      await upd("ordenes_compra_v2",t,ocId,{
        ...(String(oc?.correo_cliente||"").trim()?{}:{correo_cliente:correo}),   // el correo histórico de la OC no se reemplaza
        rut_cliente:rut||undefined,
        ultimo_reclamo_fecha:ahora, ultimo_reclamo_por:session.user.id,
      });
      await ins("oc_reclamos",t,{
        id:genId("rec"),oc_id:ocId,oc_numero:oc?.numero_oc,
        correo,cc:ccLimpio||null,fecha:ahora,
        usuario_id:session.user.id,usuario_nombre:perfil?.nombre||"",
      });
    } catch {}
    // Contactos institucionales: el correo de cobranza queda vinculado a esta OC (no sobrescribe contactos existentes)
    if(ciDisponible.current){ try{ await rpcCorreoCobranza(t,ocId,correo); }catch{} }   // solo el destinatario: las copias suelen ser de BFK
    await registrarCorreoOC({ocId,tipo:tipo||"reclamo de pago",detalle,correo});
    showToast(`Envío del reclamo registrado (confirmado por el usuario) para ${correo}`);
    setOcs([]);
    await refrescarOCs([ocId],{contactos:true});
  };

  const handleRegistrarRespuestaReclamo=async({reclamoId,fechaPrometida,notas})=>{
    const t=session.access_token;
    await upd("oc_reclamos",t,reclamoId,{
      fecha_prometida:fechaPrometida||null,
      respuesta_notas:notas||null,
      respondido_en:new Date().toISOString(),
    });
    showToast("Respuesta registrada");
    await refrescarOCs([ocDeReclamo(reclamoId)]);
  };

  // ─── RENDER ───────────────────────────────────
  if(retornoRecuperacion) return <RestablecerContrasena retorno={retornoRecuperacion} onSalir={({email,aviso,usuarioId,cambiada})=>{
    // Tras cambiar la contraseña se cerraron todas las sesiones de esa cuenta: si la guardada era suya, se descarta.
    if(cambiada&&(!session||!usuarioId||session.user?.id===usuarioId)){ setSession(null); setPerfil(null); cerrarSesionLocal(); }
    setAvisoLogin({email:email||"",aviso:aviso||""}); setRetornoRecuperacion(null);
  }} />;
  if(loadingApp) return <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",color:C.inkMuted,fontFamily:SANS}}>Cargando…</div>;
  if(!session) return <LoginScreen onLogin={handleLogin} emailInicial={avisoLogin?.email||""} avisoInicial={avisoLogin?.aviso||""} />;
  // Seguridad 23/10/2026: sin perfil BFK no se monta la aplicación (ninguna pantalla, por ninguna dirección).
  if(!perfil) return <CuentaPorAutorizar estado={accesoEstado||"error"} correo={session.user?.email||""} mensaje={accesoMensaje} onReintentar={reintentarAcceso} onSalir={handleLogout} />;
  const alertasUrgentes=calcularAlertas(ocs).filter(a=>a.nivel==="alto").length;

  // La cartola concilia contra los registros completos (lib/conciliacion.js): ya no usa una lista solo de fecha y monto.

  // Imprimir / guardar como PDF TODAS las pantallas en un solo documento (solo lectura, no toca datos).
  // En iPhone: Compartir > Imprimir, y pellizcar la vista previa para obtener el PDF.
  // Centro de Acciones (17/11/2026): bandeja de trabajo de Inicio (con o sin OC). No se muestra si la migración no está instalada.
  const centroAcciones=(categoriasAcc&&!todo)?<CentroAcciones acciones={armarAcciones(ocs,accionesSueltas)} categorias={categoriasAcc} perfiles={perfiles} perfil={perfil} ocs={ocs}
    foco={accionFoco} onFocoUsado={()=>setAccionFoco(null)} onCrear={handleCrearAccion} onActualizar={(a,patch,avance)=>handleActualizarSeguimiento(a.oc_id||null,a,patch,avance)}
    onEliminar={(a)=>handleEliminarSeguimiento(a.oc_id||null,a)} onAbrirOC={(ocId)=>{setFiltroCompras(null);setOcFoco(ocId);setVolverA(null);setTab("compras");}}
    onGuardarCategoria={perfil?.rol==="admin"?handleGuardarCategoriaAcc:undefined} onRecargar={recargarAcciones} recargando={recargandoAcc} />:null;
  const hoja=(k,nodo)=>todo?(
    <div key={"hoja_"+k} data-hoja style={{breakBefore:k==="panel"?"auto":"page",pageBreakBefore:k==="panel"?"auto":"always",marginBottom:28}}>
      <div style={{fontWeight:700,fontSize:20,color:C.ink,margin:"4px 0 12px",paddingBottom:6,borderBottom:`2px solid ${C.teal}`}}>{TABS.find(t=>t.key===k)?.label||k}</div>
      {nodo}
    </div>
  ):nodo;
  const cerrarVistaTodo=()=>{
    setPdfEstado(prev=>{ if(prev?.url) URL.revokeObjectURL(prev.url); return null; });
    setTodo(false);
  };
  const generarPdfTodo=async()=>{
    const els=[...document.querySelectorAll("[data-hoja]")];
    if(!els.length){ setPdfEstado({fase:"error",txt:"No hay pantallas para exportar."}); return; }
    setPdfEstado({fase:"generando",txt:"Generando PDF…"});
    try{
      window.scrollTo(0,0);
      const blob=await generarPdfPantallas(els,{fondo:C.paper,alMedida:(n,t)=>setPdfEstado({fase:"generando",txt:`Generando PDF… pantalla ${n} de ${t}`})});
      const nombre=`BFK Ltda - Todas las pantallas - ${hoyChile()}.pdf`;
      setPdfEstado({fase:"listo",url:URL.createObjectURL(blob),nombre,blob});
    }catch(e){ setPdfEstado({fase:"error",txt:"No se pudo generar el PDF. Intenta de nuevo."}); }
  };
  const compartirPdf=async()=>{
    const e=pdfEstado; if(!e?.blob) return;
    try{
      const f=new File([e.blob],e.nombre,{type:"application/pdf"});
      if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:e.nombre}); return; }
    }catch(err){ if(err?.name==="AbortError") return; }
    window.open(e.url,"_blank"); // respaldo: abre el PDF en el visor del navegador
  };
  const imprimirTodo=()=>{
    setMenuMas(false); setTodo(true); setPdfEstado(null);
    window.scrollTo(0,0);
    // Espera a que se dibujen todas las pantallas y genera el PDF.
    setTimeout(()=>{ generarPdfTodo(); },1200);
  };

  // ── Encabezado y estructura (Fase 3) ─────────────────────────────
  const pantalla=pantallaDe(tab)||pantallaDe(PANTALLA_INICIAL);
  const saludo=(()=>{ const h=new Date().getHours(); return h<12?"Buenos días":h<19?"Buenas tardes":"Buenas noches"; })();
  const tituloPantalla=tab==="panel"?`${saludo}, ${perfil?.nombre?.split(" ")[0]||""}`:pantalla.hub?HUBS[pantalla.hub].label:pantalla.label;
  const subtituloPantalla=tab==="panel"?new Date().toLocaleDateString("es-CL",{weekday:"long",day:"numeric",month:"long"}):pantalla.desc;
  const esAdminNav=perfil?.rol==="admin";
  const visibles=entradasPara(esAdminNav);
  const pestanasHub=pantalla.hub?pestanasDe(pantalla.hub,esAdminNav):null;
  const alertasPrivadas=alertasVP(vp);
  const nAlertas=contarAlertas(notificaciones,alertasUrgentes+alertasPrivadas.filter(a=>a.nivel==="alto").length+alertasAccionesSinOC(accionesSueltas).length)+(MODULO_CORREOS_BFK?contarCorreosAccion(correosBfk):0);
  const salir=()=>{ setMenuMas(false); handleLogout(); };
  // «+ Nuevo»: cotización privada · venta privada / OC de cliente · OC de Mercado Público (el flujo de siempre).
  const nuevo=(k)=>{ setMenuMas(false);
    if(k==="mp_oc") setAccion("compra_oc");
    else if(k==="vp_cotizacion"){ setTab("vp_cotizaciones"); setVpNueva(n=>n+1); }
    else if(k==="vp_venta") setAccion("vp_venta");
  };
  const vpProps={token:session?.access_token,perfil,vp,onRecargar:cargarVP,showToast,onAbrir:abrirVP};

  const contenidoPantallas=(
    <ModoTodoContext.Provider value={todo}><ContactosContext.Provider value={ctxContactos}><AccionesContext.Provider value={ctxAcciones}>
      {pestanasHub&&!todo&&<Pestanas etiqueta={HUBS[pantalla.hub].label} variante="subrayado" activa={tab} onCambiar={irA} items={pestanasHub.map(p=>({key:p.key,label:p.label,attrs:{"data-nav":p.key,"aria-current":tab===p.key?"page":undefined}}))} />}
      {(tab==="panel"||todo)&&hoja("panel",<>{!todo&&<CanalFiltro valor={canal} onCambiar={setCanal} dato="inicio" />}{canal==="vp"&&!todo&&centroAcciones}{canal==="vp"&&!todo&&<ResumenVentasPrivadas vp={vp} periodo="todo" onIr={(t)=>{ if(t==="notif") setFiltroAlertas({nivel:"todas",etapa:null}); irA(t); }} />}{(canal!=="vp"||todo)&&<PanelDashboard centroAcciones={centroAcciones} franjaCanales={canal==="todos"&&!todo?<ResumenVentasPrivadas vp={vp} periodo="todo" compacto sinAlerta={!esEscritorio} onIr={(t)=>{ if(t==="notif") setFiltroAlertas({nivel:"todas",etapa:null}); irA(t); }} />:null} avisoCanales={canal==="todos"&&!todo?<AvisoAlertasVP vp={vp} onIr={(t)=>{ if(t==="notif") setFiltroAlertas({nivel:"todas",etapa:null}); irA(t); }} />:null} tokenSesion={()=>sesionRef.current?.access_token||null} onQuitarAlertaCartola={handleQuitarAlertaCartola} onBuscarCompras={(q)=>{setBusquedaCompras(q);setFiltroCompras(null);setOcFoco(null);setVolverA(null);setTab("compras");}} ocs={ocs} financiadores={financiadores} gastos={gastos} pagosVendedor={pagosVendedor} cierres={cierres} ivaMensual={ivaMensual} vendedores={vendedores} pagoFinSueltos={pagoFinSueltos} aportes={aportes} ajustes={ajustesSaldo} categorias={categoriasGasto} perfil={perfil} onExportarTodo={handleExportarTodo} exportando={exportando} onNavigate={(t,filtro,ocId)=>{setFiltroCompras(filtro||null);setOcFoco(ocId||null);setVolverA(null);setTab(t);}} onAccion={(k)=>setAccion(k)} onSincronizar={completarTodasDesdeMP} onCorregirFechas={corregirFechasTodas} sincronizando={sincronizando} porAceptar={porAceptar.filter(a=>!buscarDuplicadoOC(a.numero_oc))} onActualizarPorAceptar={revisarPorAceptar} verificandoPorAceptar={verificandoPorAceptar} aceptadasSinCargar={aceptadasSinCargar.filter(a=>!buscarDuplicadoOC(a.numero_oc))} onCargarOC={(numero)=>{setCodigoOcRapida(numero);setAccion("compra_oc");}} onCargarTodasAceptadas={handleCargarTodasAceptadas} cargandoAceptadas={cargandoAceptadas} onActualizarAceptadas={revisarAceptadasSinCargar} verificandoAceptadas={verificandoAceptadas} canceladasEnMP={canceladasEnMP.filter(c=>ocs.some(o=>o.id===c.id))} onArchivarCancelada={(id)=>handleArchivarOC(id,"Cancelada en Mercado Público")} onActualizarCanceladas={revisarCanceladasEnMP} verificandoCanceladas={verificandoCanceladas} onValidarTodo={validarTodoContraMP} validandoTodo={validandoTodo} usoMP={usoMP} actMP={actMP} esCodigoMP={esCodigoMP} ultimaCartola={ultimaCartola} saldoBanco={saldoBanco} bancoMensual={bancoMensual} onEditarSaldo={()=>setAccion("saldo_banco")} />}</>)}
      {(tab==="compras"||todo)&&hoja("compras",<>{!todo&&volverA==="notif"&&<button onClick={()=>{setVolverA(null);setTab("notif");}} style={{width:"100%",textAlign:"left",background:C.tealLight,color:C.tealDark,border:"none",borderRadius:12,padding:"10px 12px",marginBottom:10,fontWeight:700,fontSize:13,minHeight:44,cursor:"pointer"}}>← Volver a Alertas</button>}<PanelCompras onAbrirOC={alAbrirOC} key={"compras-"+reinicio} pagosVendedor={pagosVendedor} onAsignarVendedor={handleAsignarVendedor} onAsignarFinanciador={handleAsignarFinanciador} correosBfk={MODULO_CORREOS_BFK?correosBfk:[]} onMarcarCorreo={handleMarcarCorreo} difsHistoricas={difsHistoricas} onCambiarFinanciamiento={handleCambiarFinanciamiento} busquedaInicial={busquedaCompras} ocs={ocs} perfiles={perfiles} filtroInicial={filtroCompras} ocFoco={ocFoco} onFocoUsado={()=>setOcFoco(null)} contactos={contactos} onEnviarReclamo={handleEnviarReclamo} onCorreoOC={handleCorreoOC} onRegistrarRespuestaReclamo={handleRegistrarRespuestaReclamo} onGuardarContacto={handleGuardarContacto} onGuardarDatosOC={handleGuardarDatosOC} onEditarEvento={handleEditarEvento} financiadores={financiadores} onConfirmarEntrega={handleEntrega} onEmitirFactura={handleFactura} onPagoCliente={handlePagoCliente} onPagoFinanciamiento={handlePagoFin} entidadesCatalogo={entidadesCatalogo} onGuardarLink={handleGuardarLink} onEliminarLink={handleEliminarLink} onEditarLink={handleEditarLink} onRepartirInversion={handleRepartirInversion} buscarDuplicadoOC={buscarDuplicadoOC} onSincronizarFecha={handleSincronizarFecha} perfil={perfil} historialCambios={historialCambios} onAgregarComentario={handleAgregarComentario} onEliminarComentario={handleEliminarComentario} onArchivarOC={handleArchivarOC} onEliminarOC={perfil?.rol==="admin"?setEliminandoOC:undefined} onEliminarFactura={handleEliminarFactura} onRegistrarNC={handleNotaCredito} onEliminarEvento={handleEliminarEvento} vendedores={vendedores} onIngresarCompra={handleIngresarCompra} onCompraDesdeCotizacion={handleCompraDesdeCotizacion} onCorregirCompra={handleCorregirCompra} onCrearSeguimiento={handleCrearSeguimiento} onActualizarSeguimiento={handleActualizarSeguimiento} onEliminarSeguimiento={handleEliminarSeguimiento} onAnularCompra={handleAnularCompra} onBuscarCotizacionOC={buscarCotizacionOC} cotizacionesOC={cotizacionesOC} onCargarCotizacionOC={cargarCotizacionOC} onAsignarResponsable={handleAsignarResponsable} onGuardarPostventa={handleGuardarPostventa} tributario={tributario} /></>)}
      {(tab==="notif"||todo)&&hoja("notif",<>{!todo&&<CanalFiltro valor={canal} onCambiar={setCanal} dato="alertas" />}<PanelNotificaciones alertasExtra={[...(canal==="mp"?[]:alertasPrivadas),...alertasAccionesSinOC(accionesSueltas)]} onAbrirExtra={(d)=>{ if(d.tab==="acciones"){ setAccionFoco(d.id); setTab("panel"); } else abrirVP(d.tab,d.id); }} correos={MODULO_CORREOS_BFK?correosBfk:null} onMarcarCorreo={handleMarcarCorreo} notificaciones={notificaciones} ocs={canal==="vp"?[]:ocs} onMarcarLeidas={handleMarcarNotificacionesLeidas} filtroAlertas={filtroAlertas} onFiltroAlertas={setFiltroAlertas} onNavigate={(t,filtro,ocId)=>{setFiltroCompras(filtro||null);setOcFoco(ocId||null);setVolverA(ocId?"notif":null);setTab(t);}} /></>)}
      {(tab==="agenda"||todo)&&hoja("agenda",<>{!todo&&<CanalFiltro valor={canal} onCambiar={setCanal} dato="agenda" />}<PanelCalendario ocs={canal==="vp"?[]:ocs} eventosExtra={canal==="mp"?[]:eventosAgendaVP(vp)} onAbrirExtra={(d)=>abrirVP(d.tab,d.id)} onMarcarFecha={handleMarcarFecha} onVerAlertas={(f)=>{setFiltroCompras(null);setOcFoco(null);setVolverA(null);setFiltroAlertas({nivel:(f&&f.nivel)||"todas",etapa:(f&&f.etapa)||null});setTab("notif");}} /></>)}
      {tab==="cotizaciones"&&!todo&&hoja("cotizaciones",<PanelCotizaciones token={session?.access_token} perfil={perfil} tributario={tributario} entidadesCatalogo={entidadesCatalogo} showToast={showToast} />)}
      {tab==="proyectos"&&!todo&&hoja("proyectos",<PanelProyectos token={session?.access_token} perfil={perfil} showToast={showToast} />)}
      {tab==="vp_clientes"&&!todo&&hoja("vp_clientes",<PanelClientes {...vpProps} focoId={vpFoco?.tab==="vp_clientes"?vpFoco.id:null} onFocoUsado={()=>setVpFoco(null)} />)}
      {tab==="vp_cotizaciones"&&!todo&&hoja("vp_cotizaciones",<PanelCotizacionesPrivadas key={"vpc-"+reinicio} {...vpProps} focoId={vpFoco?.tab==="vp_cotizaciones"?vpFoco.id:null} onFocoUsado={()=>setVpFoco(null)} nuevaSolicitada={vpNueva} onNuevaUsada={()=>setVpNueva(0)} />)}
      {tab==="vp_ordenes"&&!todo&&hoja("vp_ordenes",<PanelOrdenesVenta key={"vpo-"+reinicio} {...vpProps} focoId={vpFoco?.tab==="vp_ordenes"?vpFoco.id:null} onFocoUsado={()=>setVpFoco(null)} />)}
      {(tab==="financiamiento"||todo)&&hoja("financiamiento",<PanelFinanciamiento difsHistoricas={difsHistoricas} financiadores={financiadores} ocs={ocs} ajustes={ajustesSaldo} perfiles={perfiles} onAjustar={handleAjusteSaldo} aportes={aportes} onGuardarAporte={handleGuardarAporte} onEliminarAporte={perfil?.rol==="admin"?handleEliminarAporte:undefined} onAbonar={(finId)=>{setAbonoFinId(typeof finId==="string"||typeof finId==="number"?finId:null);setAccion("abono_fin");}} pagoFinSueltos={pagoFinSueltos} extraVP={<FinanciamientoVentasPrivadas vp={vp} financiadores={financiadores} onAbrirVenta={(id)=>abrirVP("vp_ordenes",id)} />}
        aportantesVP={vp?.instalado&&vp?.finInstalado?(vp.finAportantes||[]):[]} ventasVP={vp?.ventas||[]} cargarFinVP={vp?.instalado&&vp?.finInstalado?(persona)=>leerFinanciamientoPersona(session.access_token,persona):null} onAbrirVenta={(id)=>abrirVP("vp_ordenes",id)} />)}
      {(tab==="gastos"||todo)&&hoja("gastos",<PanelGastos gastos={gastos} categorias={categoriasGasto} ivaMensual={ivaMensual} pagosVendedor={pagosVendedor} vendedores={vendedores} onNuevoGasto={handleNuevoGasto} onGuardarIva={handleGuardarIva} onIrImpuestos={()=>irA("impuestos")} />)}
      {(tab==="finanzas"||todo)&&hoja("finanzas",<>{!todo&&<CanalFiltro valor={canal} onCambiar={setCanal} dato="finanzas" />}<FinanzasPorCanal canal={todo?"mp":canal} ocs={ocs} vp={vp} onIr={irA}><PanelResumenFinanzas ocs={ocs} financiadores={financiadores} gastos={gastos} reembolsos={vp?.reembolsos||[]} pagosVendedor={pagosVendedor} cierres={cierres} ivaMensual={ivaMensual} vendedores={vendedores} pagoFinSueltos={pagoFinSueltos} aportes={aportes} ajustes={ajustesSaldo} categorias={categoriasGasto} onIrImpuestos={()=>irA("impuestos")} /></FinanzasPorCanal></>)}
      {(tab==="impuestos"||todo)&&hoja("impuestos",<PanelImpuestos ivaMensual={ivaMensual} gastos={gastos} onGuardarIva={handleGuardarIva} onPagoF29={handlePagoF29} periodoInicial={ivaPeriodoInicial} onPeriodoInicialUsado={()=>setIvaPeriodoInicial(null)} />)}
      {(tab==="banco"||todo)&&hoja("banco",<PanelBanco ocs={ocs} financiadores={financiadores} gastos={gastos} reembolsos={vp?.reembolsos||[]} pagosVendedor={pagosVendedor} cierres={cierres} ivaMensual={ivaMensual} vendedores={vendedores} pagoFinSueltos={pagoFinSueltos} aportes={aportes} saldoBanco={saldoBanco} ultimaCartola={ultimaCartola} bancoMensual={bancoMensual} onEditarSaldo={()=>setAccion("saldo_banco")} onImportarCartola={()=>setAccion("cartola")} onQuitarAlertaCartola={handleQuitarAlertaCartola} />)}
      {(tab==="vendedores"||todo)&&hoja("vendedores",<PanelVendedores vendedores={vendedores} ocs={ocs} ivaMensual={ivaMensual} gastos={gastos} pagosVendedor={pagosVendedor} cierres={cierres} onRevisarOC={handleRevisarOC} onDecidirComision={handleDecidirComision} onGuardarIva={handleGuardarIva} onPagoVendedor={handlePagoVendedorSimple} onAnularPago={handleAnularPagoVendedor} esAdmin={perfil?.rol==="admin"} onIrImpuestos={(p)=>{ setIvaPeriodoInicial(p&&Number.isInteger(p.anio)&&Number.isInteger(p.mes)?{anio:p.anio,mes:p.mes}:null); irA("impuestos"); }} onVerOCs={(filtro)=>{setFiltroCompras(filtro);setOcFoco(null);setVolverA(null);setTab("compras");}} onAbrirOC={(ocId)=>{setFiltroCompras(null);setOcFoco(ocId);setVolverA(null);setTab("compras");}} />)}
      {(tab==="usuarios"||todo)&&perfil?.rol==="admin"&&hoja("usuarios",<PanelUsuarios perfilPropio={perfil} onRecargar={cargarTodo} onEliminarOC={setEliminandoOC} eliminacionesVersion={eliminacionesVersion} difsHistoricas={difsHistoricas} perfiles={perfiles} ocs={ocs} ocsArchivadas={ocsArchivadas} onRestaurarOC={handleRestaurarOC} onChangeRol={handleChangeRol} session={session} showToast={showToast} entidadesCatalogo={entidadesCatalogo} onEntidadesImportadas={handleEntidadesImportadas} usoMP={usoMP} sincronizando={sincronizando} validandoTodo={validandoTodo} exportando={exportando} onCorregirFechas={corregirFechasTodas} onValidarTodo={validarTodoContraMP} onExportarTodo={handleExportarTodo} configVP={todo?null:<ConfigVentasPrivadas key={vp.instalado?"vp-cfg":"vp-cfg-0"} token={session?.access_token} vp={vp} onRecargar={cargarVP} showToast={showToast} />} />)}
    </AccionesContext.Provider></ContactosContext.Provider></ModoTodoContext.Provider>
  );

  // Contenido + ventanas, igual en celular y escritorio
  const ventanas=(
    <>
      {/* MODAL NUEVA OC */}
      {accion==="compra_oc"&&(
        <Modal title="Nueva OC" onClose={()=>{setAccion(null);setCodigoOcRapida("");}}>
          <NuevaOCRapida perfil={perfil} vendedores={vendedores} entidadesCatalogo={entidadesCatalogo}
            codigoInicial={codigoOcRapida} buscarDuplicado={buscarDuplicadoOC}
            onGuardar={handleNuevaOCRapida} onCerrar={()=>{setAccion(null);setCodigoOcRapida("");}}
            financiadores={financiadores}
            onCandidatasCotizacion={(ocMP)=>cotizacionesCandidatasOC(session.access_token,ocMP)}
            onBuscarCotizacionTexto={(q)=>buscarCotizacionesTexto(session.access_token,q)}
            onCargarCotizacion={cargarCotizacionOC} onGuardarConCotizacion={handleNuevaOCConCotizacion} />
          <button onClick={()=>setAccion("compra_manual")}
            style={{width:"100%",background:"none",border:"none",color:C.inkFaint,fontSize:12,cursor:"pointer",marginTop:14,textDecoration:"underline"}}>
            Ingresar manualmente (formulario completo)
          </button>
        </Modal>
      )}
      {accion==="compra"&&<Modal title="Ingresar compra" onClose={()=>setAccion(null)}><FormCompraRapida ocs={ocs} financiadores={financiadores} perfil={perfil} onSave={handleCompraRapida} /></Modal>}
      {accion==="entrega"&&<Modal title="Ingresar entrega" onClose={()=>setAccion(null)}><FormConfirmarEntrega ocs={ocs} onSave={handleEntrega} /></Modal>}
      {accion==="factura"&&<Modal title="Ingresar factura" onClose={()=>setAccion(null)}><FormEmitirFactura ocs={ocs} onSave={handleFactura} /></Modal>}
      {eliminandoOC&&perfil?.rol==="admin"&&<Modal title="Eliminar OC definitivamente" onClose={()=>setEliminandoOC(null)}><EliminarOCDefinitiva token={session.access_token} oc={eliminandoOC} todas={[...ocs,...ocsArchivadas]} onEliminada={handleOCEliminada} /></Modal>}
      {accion==="saldo_banco"&&(
        <Modal title="Saldo de la cuenta del banco" onClose={()=>setAccion(null)}>
          <FormSaldoBanco actual={saldoBanco} onSave={handleGuardarSaldoBanco} />
        </Modal>
      )}
      {accion==="cartola"&&<Modal title="Cartola del banco: conciliar" onClose={()=>setAccion(null)}><ImportarCartola ocs={ocs} financiadores={financiadores} vendedores={vendedores} categorias={categoriasGasto} gastos={gastos} pagosVendedor={pagosVendedor} cierres={cierres} pagoFinSueltos={pagoFinSueltos} aportes={aportes} onRegistrar={handleCobrosDesdeCartola} onRegistrarEgresos={handleEgresosDesdeCartola} onRegistrarRetiro={handleRetiroDesdeCartola} onLeerDatosFrescos={leerDatosConciliacion} onRecargar={cargarTodo} onLeerDecisiones={leerDecisionesConciliacion} onDecidir={decidirConciliacion} onAnularDecision={anularDecisionConciliacion} reembolsos={vp?.reembolsos||[]} onReembolso={reembolsoDesdeCartola} /></Modal>}
      {accion==="abono_fin"&&<Modal title="Abonar a financiador" onClose={()=>setAccion(null)}><FormAbonoFinanciador ocs={ocs} financiadores={financiadores} financiadorInicial={abonoFinId} onSave={handleAbonoFinanciador} difsHistoricas={difsHistoricas} /></Modal>}
      {accion==="pago_cliente"&&<Modal title="Ingresar pago" onClose={()=>setAccion(null)}><FormPagoCliente ocs={ocs} onSave={handlePagoCliente} /></Modal>}
      {accion==="vp_venta"&&<NuevaVentaPrivada token={session?.access_token} perfil={perfil} vp={vp} showToast={showToast} onRecargar={cargarVP} onCerrar={()=>setAccion(null)} onCreada={async(v)=>{ setAccion(null); await cargarVP(); abrirVP("vp_ordenes",v.id); }} />}
      {accion==="compra_manual"&&<Modal title="Nueva OC — manual" onClose={()=>setAccion(null)}><FormIngresarCompra perfil={perfil} ocs={ocs} financiadores={financiadores} vendedores={vendedores} entidadesCatalogo={entidadesCatalogo} buscarDuplicado={buscarDuplicadoOC} onSave={handleIngresarCompra} /></Modal>}

      <Toast toast={toast} />
      <AvisoVersionNueva />
      {estadoSes.estado==="vencida"&&<AvisoSesion email={session.user?.email||""} onCerrarSesion={handleLogout} />}
    </>
  );

  if(esEscritorio){
    return (
      <div style={{minHeight:"100vh",background:C.paper,fontFamily:SANS,display:"flex",alignItems:"flex-start"}}>
        <BarraLateral visibles={visibles} tab={tab} onIr={irA} nAlertas={nAlertas} perfil={perfil} onNuevo={nuevo} onImprimir={imprimirTodo} onSalir={salir} onActualizar={actualizarAhora} actualizadoEn={actualizadoEn} />
        <div style={{flex:1,minWidth:0}}>
          <header data-noprint style={{position:"sticky",top:0,zIndex:20,background:"rgba(247,248,250,0.94)",backdropFilter:"blur(10px)",borderBottom:`1px solid ${C.border}`}}>
            <div style={{maxWidth:ANCHO_CONTENIDO,margin:"0 auto",padding:"18px 28px 14px",boxSizing:"border-box"}}>
              <h1 style={{margin:0,fontSize:20,fontWeight:700,color:C.ink,letterSpacing:-0.4,lineHeight:1.2}}>{tituloPantalla}</h1>
              <div style={{fontSize:13,color:C.inkMuted,marginTop:3}}>{subtituloPantalla}</div>
            </div>
          </header>
          {todo&&(
            <div data-noprint style={{position:"sticky",top:0,zIndex:30,background:C.tealLight,borderBottom:`2px solid ${C.teal}`,padding:"12px 16px",display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
              <div style={{flex:1,minWidth:180,fontSize:13,color:C.ink,fontWeight:600,lineHeight:1.35}}>
                {pdfEstado?.fase==="generando"?pdfEstado.txt:pdfEstado?.fase==="listo"?"PDF listo con todas las pantallas.":pdfEstado?.fase==="error"?pdfEstado.txt:"Preparando todas las pantallas…"}
                {pdfEstado?.fase==="listo"&&<span style={{display:"block",fontWeight:500,color:C.inkMuted,fontSize:12}}>Toca "Guardar PDF" y elige "Guardar en Archivos".</span>}
              </div>
              {pdfEstado?.fase==="listo"&&<button onClick={compartirPdf} style={{background:C.tealDark,color:"#fff",border:"none",borderRadius:8,padding:"10px 14px",fontSize:13,fontWeight:600,cursor:"pointer"}}>Guardar PDF</button>}
              {pdfEstado?.fase==="listo"&&<a href={pdfEstado.url} target="_blank" rel="noreferrer" style={{color:C.tealDark,fontSize:13,fontWeight:600,padding:"10px 6px"}}>Abrir</a>}
              {pdfEstado?.fase==="error"&&<button onClick={generarPdfTodo} style={{background:C.tealDark,color:"#fff",border:"none",borderRadius:8,padding:"10px 14px",fontSize:13,fontWeight:600,cursor:"pointer"}}>Reintentar</button>}
              <button onClick={cerrarVistaTodo} style={{background:"transparent",color:C.inkMuted,border:`1px solid ${C.border}`,borderRadius:12,padding:"10px 14px",fontSize:13,fontWeight:500,cursor:"pointer"}}>Volver</button>
            </div>
          )}
          <main id="contenido" className={todo?"bfk-modo-todo":undefined} style={{maxWidth:ANCHO_CONTENIDO,margin:"0 auto",padding:"20px 28px 56px",boxSizing:"border-box"}}>
            {contenidoPantallas}
          </main>
        </div>
        {ventanas}
      </div>
    );
  }

  return (
    <div style={{minHeight:"100vh",background:C.paper,fontFamily:SANS,paddingBottom:"calc(104px + env(safe-area-inset-bottom))"}}>
      {/* ENCABEZADO (celular): título de la pantalla y + Nuevo. Imprimir y Cerrar sesión están en "Más". */}
      <header data-noprint style={{background:"rgba(255,255,255,0.96)",backdropFilter:"blur(12px)",padding:"calc(10px + env(safe-area-inset-top)) 16px 10px",color:C.ink,borderBottom:`1px solid ${C.border}`,position:"sticky",top:0,zIndex:30}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,maxWidth:760,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,minWidth:0,flex:1}}>
            <div aria-hidden="true" style={{width:34,height:34,background:C.night,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:MONO,color:C.teal,fontWeight:700,fontSize:12,flexShrink:0}}>BFK</div>
            <div style={{minWidth:0}}>
              <h1 style={{margin:0,fontWeight:700,fontSize:16,letterSpacing:-0.3,lineHeight:1.25,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{tituloPantalla}</h1>
              <div style={{fontSize:12,color:C.inkMuted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{subtituloPantalla}</div>
            </div>
          </div>
          <MenuNuevo onElegir={nuevo} compacto alinear="derecha" />
        </div>
      </header>

      {todo&&(
        <div data-noprint style={{position:"sticky",top:0,zIndex:30,background:C.tealLight,borderBottom:`2px solid ${C.teal}`,padding:"12px 16px",display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          <div style={{flex:1,minWidth:180,fontSize:13,color:C.ink,fontWeight:600,lineHeight:1.35}}>
            {pdfEstado?.fase==="generando"?pdfEstado.txt:pdfEstado?.fase==="listo"?"PDF listo con todas las pantallas.":pdfEstado?.fase==="error"?pdfEstado.txt:"Preparando todas las pantallas…"}
            {pdfEstado?.fase==="listo"&&<span style={{display:"block",fontWeight:500,color:C.inkMuted,fontSize:12}}>Toca "Guardar PDF" y elige "Guardar en Archivos".</span>}
          </div>
          {pdfEstado?.fase==="listo"&&<button onClick={compartirPdf} style={{background:C.tealDark,color:"#fff",border:"none",borderRadius:8,padding:"10px 14px",fontSize:13,fontWeight:600,cursor:"pointer"}}>Guardar PDF</button>}
          {pdfEstado?.fase==="listo"&&<a href={pdfEstado.url} target="_blank" rel="noreferrer" style={{color:C.tealDark,fontSize:13,fontWeight:600,padding:"10px 6px"}}>Abrir</a>}
          {pdfEstado?.fase==="error"&&<button onClick={generarPdfTodo} style={{background:C.tealDark,color:"#fff",border:"none",borderRadius:8,padding:"10px 14px",fontSize:13,fontWeight:600,cursor:"pointer"}}>Reintentar</button>}
          <button onClick={cerrarVistaTodo} style={{background:"transparent",color:C.inkMuted,border:`1px solid ${C.border}`,borderRadius:12,padding:"10px 14px",fontSize:13,fontWeight:500,cursor:"pointer"}}>Volver</button>
        </div>
      )}
      <main id="contenido" className={todo?"bfk-modo-todo":undefined} style={{padding:16,maxWidth:760,margin:"0 auto"}}>
        {contenidoPantallas}
      </main>

      {/* NAVEGACIÓN (celular): 4 principales + Más */}
      <MenuMas abierto={menuMas} onCerrar={()=>setMenuMas(false)} visibles={visibles} tab={tab} onIr={irA} perfil={perfil} onImprimir={imprimirTodo} onSalir={salir} onActualizar={actualizarAhora} actualizadoEn={actualizadoEn} />
      <BarraInferior visibles={visibles} tab={tab} onIr={irA} menuAbierto={menuMas} onAlternarMenu={()=>setMenuMas(v=>!v)} nAlertas={nAlertas} />

      {ventanas}
    </div>
  );
}
