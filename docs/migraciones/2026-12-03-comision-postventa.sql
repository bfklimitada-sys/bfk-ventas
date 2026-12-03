-- 2026-12-03-comision-postventa (aprobada por Kevin 03/12/2026 13:16: «La post venta igual debe descontar»).
-- Desde noviembre 2026 la utilidad de la comisión de una OC descuenta sus costos de postventa (eventos_postventa.costo_extra),
-- igual que la app. Solo cambia la utilidad que el disparador guarda al marcar la OC pagada (comision_utilidad):
-- liquidación de noviembre 2026 o posterior y sin período cerrado. No toca filas, pagos, liquidaciones ni meses anteriores.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '60s';
create or replace function public.oc_trg_comision_liquidacion() returns trigger
language plpgsql set search_path = public, pg_temp as $function$
declare p record;
begin
  if public.fin_es_importacion() then return new; end if;
  -- Desde la app (sesión anon/authenticated): solo un administrador cambia la liquidación o la revisión; la utilidad
  -- liquidada nunca se escribe directo.
  if public.fin_es_cliente() then
    if (new.comision_anio, new.comision_mes, new.comision_revision, new.comision_revision_motivo)
       is distinct from (old.comision_anio, old.comision_mes, old.comision_revision, old.comision_revision_motivo)
       and not public.bfk_es_admin() then
      raise exception 'Solo un administrador puede cambiar la liquidación o la revisión de la comisión de la OC %', old.numero_oc using errcode = 'P4V03';
    end if;
    new.comision_utilidad := old.comision_utilidad;
  end if;
  if coalesce(new.vendedor_pagado, false) and not coalesce(old.vendedor_pagado, false) then
    if new.comision_anio is null then
      select * into p from public.fin_periodo_comision(new.id);
      new.comision_anio := p.anio; new.comision_mes := p.mes;
    end if;
    new.comision_utilidad := coalesce(new.monto_total, 0) - coalesce(new.costo_total, 0)
      - case when new.comision_cierre_anio is null and new.comision_anio * 12 + new.comision_mes >= 2026 * 12 + 11
             then coalesce((select sum(coalesce(e.costo_extra, 0)) from public.eventos_postventa e where e.oc_id = new.id), 0) else 0 end;
  elsif not coalesce(new.vendedor_pagado, false) and coalesce(old.vendedor_pagado, false) then
    new.comision_utilidad := null;
  end if;
  return new;
end $function$;
commit;
