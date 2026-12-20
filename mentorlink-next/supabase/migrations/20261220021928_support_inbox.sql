-- Isolated support inbox. No direct client access; every request passes through server authorization.
create table public.support_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  phone text check (char_length(phone) <= 40),
  category text not null check (category in ('registration','technical','meeting','activity','safety','other')),
  status text not null check (status in ('new','waiting','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  admin_note text not null default '' check (char_length(admin_note) <= 4000),
  user_unread boolean not null default false
);
create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.support_threads(id) on delete cascade,
  sender text not null check (sender in ('user','admin')),
  body text not null check (char_length(btrim(body)) between 1 and 4000),
  created_at timestamptz not null default now(),
  delivery text not null default 'internal' check (delivery in ('internal','pending','sent','failed'))
);
create table public.support_rate_limits (
  key text primary key, bucket timestamptz not null, attempts integer not null
);
create index support_threads_owner_idx on public.support_threads(user_id, updated_at desc);
create index support_threads_status_idx on public.support_threads(status, updated_at desc);
create index support_messages_thread_idx on public.support_messages(thread_id, created_at);
alter table public.support_threads enable row level security;
alter table public.support_messages enable row level security;
alter table public.support_rate_limits enable row level security;
revoke all on public.support_threads, public.support_messages, public.support_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.support_threads, public.support_messages, public.support_rate_limits to service_role;

create function public.support_take_rate_limit(p_key text, p_limit integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
  insert into public.support_rate_limits as r(key,bucket,attempts)
  values(p_key, date_trunc('hour', now()), 1)
  on conflict(key) do update set
    attempts = case when r.bucket = excluded.bucket then r.attempts + 1 else 1 end,
    bucket = excluded.bucket returning attempts into n;
  return n <= p_limit;
end;
$$;
revoke all on function public.support_take_rate_limit(text,integer) from public, anon, authenticated;
grant execute on function public.support_take_rate_limit(text,integer) to service_role;

create function public.support_create_thread(p_user uuid,p_name text,p_email text,p_phone text,p_category text,p_sender text,p_body text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare tid uuid;
begin
  insert into public.support_threads(user_id,name,email,phone,category,status,user_unread)
  values(p_user,p_name,p_email,p_phone,p_category,case when p_sender='admin' then 'waiting' else 'new' end,p_sender='admin' and p_user is not null)
  returning id into tid;
  insert into public.support_messages(thread_id,sender,body,delivery)
  values(tid,p_sender,p_body,case when p_sender='admin' and p_user is null then 'pending' else 'internal' end);
  return tid;
end;
$$;
revoke all on function public.support_create_thread(uuid,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.support_create_thread(uuid,text,text,text,text,text,text) to service_role;

create function public.support_append_message(p_thread uuid,p_user uuid,p_sender text,p_body text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare t public.support_threads%rowtype; mid uuid;
begin
  select * into t from public.support_threads where id=p_thread for update;
  if not found or (p_sender='user' and (p_user is null or t.user_id is distinct from p_user)) then
    raise exception 'Thread not found' using errcode='P0002';
  end if;
  insert into public.support_messages(thread_id,sender,body,delivery)
  values(t.id,p_sender,p_body,case when p_sender='admin' and t.user_id is null then 'pending' else 'internal' end)
  returning id into mid;
  update public.support_threads set updated_at=now(),status=case when p_sender='user' then 'new' else 'waiting' end,
    user_unread=(p_sender='admin' and t.user_id is not null) where id=t.id;
  return mid;
end;
$$;
revoke all on function public.support_append_message(uuid,uuid,text,text) from public, anon, authenticated;
grant execute on function public.support_append_message(uuid,uuid,text,text) to service_role;
