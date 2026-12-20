-- The Starter Kit thank-you email and the stop link (December 9, 2026).
-- Run once in the SQL editor of project tristianwalker-web (skqokhaeowarshcvzxpl).
-- Safe to run again. Only the service key, used by /api/welcome and
-- /api/unsubscribe on the server, writes these two columns; the public key
-- still can only add a signup.

alter table public.subscribers add column if not exists welcomed_at     timestamptz;
alter table public.subscribers add column if not exists unsubscribed_at timestamptz;

-- Check after running: both columns exist, and anon still cannot read.
-- select column_name from information_schema.columns
--  where table_schema = 'public' and table_name = 'subscribers'
--    and column_name in ('welcomed_at', 'unsubscribed_at');
