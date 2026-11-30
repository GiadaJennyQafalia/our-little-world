-- Our little world · pulizia, da lanciare DOPO che l'app nuova è pubblicata e tu e Francesco la state usando.
-- Toglie i due ponti per l'app vecchia. Dopo questo, un telefono con la versione vecchia dell'app non riesce più a scrivere.
-- La copia di sicurezza docs_backup_prima_case NON viene toccata: cancellala a mano solo quando sei sicura (drop table public.docs_backup_prima_case;).
alter table public.docs alter column casa_id drop default;
drop function if exists public.doc_merge(text, text, jsonb);
