-- Our little world · TORNARE INDIETRO dopo 3_migrazione_casa_vera.sql
-- Vale solo finché nessun'altra coppia ha usato l'app. Tiene i dati della casa di Giada e Francesco così come sono ora
-- (comprese le faccende fatte dopo la migrazione) e toglie tutto il resto. La copia docs_backup_prima_case resta com'era.
-- Dopo averlo lanciato, l'app vera deve essere quella vecchia (versione 3.44.x): se hai già pubblicato la nuova, non usarlo.

do $$
declare v_casa uuid; v_pk text; p record;
begin
  select id into v_casa from public.casa order by creata_il limit 1;
  delete from public.docs where casa_id <> v_casa;

  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'docs' loop
    execute format('drop policy %I on public.docs', p.policyname);
  end loop;
  select conname into v_pk from pg_constraint where conrelid = 'public.docs'::regclass and contype = 'p';
  execute format('alter table public.docs drop constraint %I', v_pk);
  alter table public.docs drop column casa_id;
  alter table public.docs add primary key (coll, id);
end $$;

-- La regola di accesso di prima (usa la funzione e_membro() che c'è ancora)
create policy "solo i membri" on public.docs for all to authenticated using (e_membro()) with check (e_membro());

drop function if exists public.doc_merge(uuid, text, text, jsonb);
drop function if exists public.doc_merge(text, text, jsonb);
create function public.doc_merge(p_coll text, p_id text, p_patch jsonb)
returns jsonb
language sql security invoker set search_path = public
as $$
  insert into public.docs as d (coll, id, data, updated_at) values (p_coll, p_id, p_patch, now())
  on conflict (coll, id) do update set data = d.data || excluded.data, updated_at = now()
  returning d.data
$$;
grant execute on function public.doc_merge(text, text, jsonb) to authenticated;

drop table if exists public.membri_casa;
drop table if exists public.casa;
drop function if exists public.crea_casa(text), public.entra_con_codice(text), public.mie_case();

select count(*) as dati_ora, (select count(*) from public.docs_backup_prima_case) as dati_nella_copia from public.docs;
