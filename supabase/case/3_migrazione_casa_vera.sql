-- Our little world · passaggio del progetto VERO alla struttura a più case
-- Da lanciare UNA volta nel progetto vero (non in owl-prova): SQL Editor → New query → incolla tutto → Run.
--
-- Cosa fa, in ordine (tutto o niente: l'editor esegue lo script come un'unica operazione, quindi se un passo dà errore non cambia nulla):
--   1. si ferma se la migrazione è già stata fatta o se gli utenti non sono i 2 attesi;
--   2. copia di sicurezza di tutti i dati in public.docs_backup_prima_case (non leggibile dall'app);
--   3. crea la casa di Giada e Francesco con il suo codice invito e ci mette dentro i 2 account;
--   4. dà a ogni dato esistente l'etichetta di quella casa (nessun dato viene toccato o cancellato);
--   5. sostituisce la regola di accesso: ognuno vede solo i dati delle case di cui fa parte;
--   6. fino a quando l'app nuova non è pubblicata, l'app vecchia continua a funzionare: i dati che scrive
--      finiscono nella casa di Giada e Francesco (valore predefinito + vecchia funzione doc_merge).
--      Questi due ponti si tolgono dopo con 5_pulizia_dopo_migrazione.sql.
-- Per tornare indietro (solo prima che altre coppie usino l'app): 4_annulla_migrazione.sql.


-- 1. Controlli di sicurezza ---------------------------------------------------
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'docs' and column_name = 'casa_id') then
    raise exception 'La migrazione è già stata fatta: non lancio niente.';
  end if;
  if (select count(*) from auth.users) <> 2 then
    raise exception 'Mi aspettavo 2 utenti (Giada e Francesco) e ne trovo %: controlla prima.', (select count(*) from auth.users);
  end if;
end $$;

-- 2. Copia di sicurezza (invisibile all'app: nessun permesso, nessuna regola) -------
create table public.docs_backup_prima_case as table public.docs;
alter table public.docs_backup_prima_case enable row level security;
revoke all on public.docs_backup_prima_case from anon, authenticated;

-- 3. Le case e chi ci abita ---------------------------------------------------
create table public.casa (
  id         uuid primary key default gen_random_uuid(),
  nome       text not null default 'La nostra casa',
  codice     text not null unique,
  creata_da  uuid references auth.users(id) on delete set null,
  creata_il  timestamptz not null default now()
);
create table public.membri_casa (
  casa_id    uuid not null references public.casa(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  entrato_il timestamptz not null default now(),
  primary key (casa_id, user_id)
);
create index membri_casa_utente on public.membri_casa(user_id);

create function public.mie_case()
returns setof uuid
language sql stable security definer set search_path = public
as $$ select casa_id from public.membri_casa where user_id = auth.uid() $$;

-- 4. La casa di Giada e Francesco, con tutti i dati esistenti -----------------
do $$
declare
  parole text[] := array['GUFO','LUNA','DRAGO','FATA','ROCCA','STELLA','VOLPE','CORVO',
                         'GATTO','MUSCHIO','LANTERNA','POZIONE','FUNGO','RUNA','TORRE','FELCE'];
  v_codice text; v_id uuid; v_nome text; v_pk text;
begin
  select nullif(trim(data->>'nome'), '') into v_nome from public.docs where coll = 'config' and id = 'casa';
  loop
    v_codice := parole[1 + floor(random() * array_length(parole, 1))::int] || '-' || lpad(floor(random() * 10000)::int::text, 4, '0');
    exit when not exists (select 1 from public.casa where codice = v_codice);
  end loop;
  insert into public.casa (nome, codice, creata_da)
    values (coalesce(v_nome, 'Our little world'), v_codice, (select id from auth.users order by created_at limit 1))
    returning id into v_id;
  insert into public.membri_casa (casa_id, user_id) select v_id, id from auth.users;

  alter table public.docs add column casa_id uuid;
  update public.docs set casa_id = v_id;
  alter table public.docs alter column casa_id set not null;
  select conname into v_pk from pg_constraint where conrelid = 'public.docs'::regclass and contype = 'p';
  execute format('alter table public.docs drop constraint %I', v_pk);
  alter table public.docs add primary key (casa_id, coll, id);
  alter table public.docs add foreign key (casa_id) references public.casa(id) on delete cascade;
  -- Ponte per l'app vecchia: se non indica la casa, i dati vanno in questa.
  execute format('alter table public.docs alter column casa_id set default %L', v_id);
  raise notice 'Casa creata: % · codice invito %', v_id, v_codice;
end $$;

-- 5. Regole di accesso (RLS) ---------------------------------------------------
alter table public.casa        enable row level security;
alter table public.membri_casa enable row level security;
alter table public.docs        enable row level security;

do $$
declare p record;
begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'docs' loop
    execute format('drop policy %I on public.docs', p.policyname);
  end loop;
end $$;

create policy "vedo le mie case" on public.casa
  for select to authenticated using (id in (select public.mie_case()));
create policy "vedo chi abita con me" on public.membri_casa
  for select to authenticated using (casa_id in (select public.mie_case()));
create policy "dati della mia casa" on public.docs
  for all to authenticated
  using      (casa_id in (select public.mie_case()))
  with check (casa_id in (select public.mie_case()));

grant usage on schema public to authenticated, service_role;
grant select on public.casa, public.membri_casa to authenticated, service_role;
grant select, insert, update, delete on public.docs to authenticated, service_role;
revoke insert, update, delete on public.casa, public.membri_casa from anon, authenticated;
revoke all on public.docs from anon;

-- 6. Funzioni dell'app nuova ----------------------------------------------------
create function public.crea_casa(p_nome text default 'La nostra casa')
returns json
language plpgsql security definer set search_path = public
as $$
declare
  parole text[] := array['GUFO','LUNA','DRAGO','FATA','ROCCA','STELLA','VOLPE','CORVO',
                         'GATTO','MUSCHIO','LANTERNA','POZIONE','FUNGO','RUNA','TORRE','FELCE'];
  v_codice text; v_id uuid;
begin
  if auth.uid() is null then raise exception 'Serve essere entrati con un account'; end if;
  loop
    v_codice := parole[1 + floor(random() * array_length(parole, 1))::int] || '-' || lpad(floor(random() * 10000)::int::text, 4, '0');
    exit when not exists (select 1 from public.casa where codice = v_codice);
  end loop;
  insert into public.casa (nome, codice, creata_da)
    values (coalesce(nullif(trim(p_nome), ''), 'La nostra casa'), v_codice, auth.uid()) returning id into v_id;
  insert into public.membri_casa (casa_id, user_id) values (v_id, auth.uid());
  return json_build_object('id', v_id, 'codice', v_codice);
end $$;

create function public.entra_con_codice(p_codice text)
returns json
language plpgsql security definer set search_path = public
as $$
declare v_casa public.casa;
begin
  if auth.uid() is null then raise exception 'Serve essere entrati con un account'; end if;
  select * into v_casa from public.casa where codice = upper(trim(p_codice));
  if not found then raise exception 'Codice non valido' using errcode = 'P0002'; end if;
  insert into public.membri_casa (casa_id, user_id) values (v_casa.id, auth.uid()) on conflict do nothing;
  return json_build_object('id', v_casa.id, 'nome', v_casa.nome);
end $$;

create function public.doc_merge(p_casa uuid, p_coll text, p_id text, p_patch jsonb)
returns jsonb
language sql security invoker set search_path = public
as $$
  insert into public.docs as d (casa_id, coll, id, data, updated_at) values (p_casa, p_coll, p_id, p_patch, now())
  on conflict (casa_id, coll, id) do update set data = d.data || excluded.data, updated_at = now()
  returning d.data
$$;

-- Ponte per l'app vecchia: la vecchia doc_merge senza casa scrive nella casa predefinita.
drop function if exists public.doc_merge(text, text, jsonb);
create function public.doc_merge(p_coll text, p_id text, p_patch jsonb)
returns jsonb
language sql security invoker set search_path = public
as $$
  insert into public.docs as d (coll, id, data, updated_at) values (p_coll, p_id, p_patch, now())
  on conflict (casa_id, coll, id) do update set data = d.data || excluded.data, updated_at = now()
  returning d.data
$$;

revoke execute on function public.crea_casa(text), public.entra_con_codice(text), public.doc_merge(uuid, text, text, jsonb),
  public.doc_merge(text, text, jsonb), public.mie_case() from public, anon;
grant execute on function public.crea_casa(text), public.entra_con_codice(text), public.doc_merge(uuid, text, text, jsonb),
  public.doc_merge(text, text, jsonb), public.mie_case() to authenticated;

-- 7. Aggiornamenti in tempo reale -------------------------------------------------
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- 8. Riepilogo: deve dire 144 dati nella casa, 2 membri (o i numeri di prima) ------
select c.nome, c.codice,
       (select count(*) from public.docs d where d.casa_id = c.id)            as dati,
       (select count(*) from public.docs_backup_prima_case)                   as dati_nella_copia,
       (select count(*) from public.membri_casa m where m.casa_id = c.id)     as membri
from public.casa c;

