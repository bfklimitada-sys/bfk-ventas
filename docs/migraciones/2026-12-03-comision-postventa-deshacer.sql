-- Deshacer 2026-12-03-comision-postventa: vuelve el disparador EXACTAMENTE como estaba en producción (leído el 03/12/2026).
begin;
set local lock_timeout = '5s';
CREATE OR REPLACE FUNCTION public.oc_trg_comision_liquidacion()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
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
    new.comision_utilidad := coalesce(new.monto_total, 0) - coalesce(new.costo_total, 0);
  elsif not coalesce(new.vendedor_pagado, false) and coalesce(old.vendedor_pagado, false) then
    new.comision_utilidad := null;
  end if;
  return new;
end $function$
;
commit;
