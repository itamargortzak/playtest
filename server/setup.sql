-- DOPE WARS EMPIRES: online setup. Paste ALL of this into Supabase > SQL Editor and press Run.
-- Safe to run again after an update: it keeps your players.

create table if not exists public.dw_players(
  id uuid primary key, secret text not null,
  name text not null default 'Boss', title text not null default '', cartel text not null default '',
  level int not null default 1, power float8 not null default 1, defense float8 not null default 1,
  influence float8 not null default 0, crew int not null default 0, bosses int not null default 0,
  cash float8 not null default 0, score float8 not null default 0,
  wins int not null default 0, losses int not null default 0, robbed int not null default 0,
  shield_until timestamptz not null default now(), joined timestamptz not null default now(), seen timestamptz not null default now());

alter table public.dw_players add column if not exists ego text not null default '';
alter table public.dw_players add column if not exists money float8 not null default 0; -- cash plus bank, only for showing off
alter table public.dw_players add column if not exists gear jsonb not null default '{}';

create table if not exists public.dw_fights(
  id bigint generated always as identity primary key,
  attacker uuid not null references public.dw_players(id) on delete cascade,
  defender uuid not null references public.dw_players(id) on delete cascade,
  won boolean not null, loot float8 not null default 0, revenge boolean not null default false,
  avenged boolean not null default false, at timestamptz not null default now(),
  attacker_seen boolean not null default false, defender_seen boolean not null default false);
create index if not exists dw_fights_def on public.dw_fights(defender, at);
create index if not exists dw_fights_att on public.dw_fights(attacker, at);
create index if not exists dw_players_score on public.dw_players(score desc);

-- Full copy of every player's game, plus the private code that opens it (stored scrambled)
create table if not exists public.dw_saves(
  id uuid primary key references public.dw_players(id) on delete cascade,
  code text unique, data text, level int not null default 1, saved timestamptz not null default now(),
  prev text, prev_level int);  -- prev: the game before a restart, kept for emergencies

-- FRIENDS: a asked b. ok = both agreed. GIFTS: picked up by the other phone, up to 3 a day per friend.
create table if not exists public.dw_friends(
  a uuid not null references public.dw_players(id) on delete cascade, b uuid not null references public.dw_players(id) on delete cascade,
  ok boolean not null default false, at timestamptz not null default now(), primary key (a, b));
create index if not exists dw_friends_b on public.dw_friends(b);
create table if not exists public.dw_gifts(
  id bigint generated always as identity primary key,
  giver uuid not null references public.dw_players(id) on delete cascade, taker uuid not null references public.dw_players(id) on delete cascade,
  kind text not null, at timestamptz not null default now(), taken boolean not null default false);
create index if not exists dw_gifts_taker on public.dw_gifts(taker, taken);
create index if not exists dw_gifts_giver on public.dw_gifts(giver, taker, at);
alter table public.dw_friends enable row level security;
alter table public.dw_gifts enable row level security;
revoke all on public.dw_friends, public.dw_gifts from public, anon, authenticated;

-- Nobody touches the tables directly. The game may only call dw_sync, dw_attack, dw_crew, dw_look and dw_restore below.
alter table public.dw_players enable row level security;
alter table public.dw_fights enable row level security;
alter table public.dw_saves enable row level security;
revoke all on public.dw_players, public.dw_fights, public.dw_saves from public, anon, authenticated;

create or replace function public.dw_num(s jsonb, k text, hi float8) returns float8
language sql immutable set search_path = public, pg_temp as
$$ select greatest(0, least(hi, coalesce((s->>k)::float8, 0))) $$;

create or replace function public.dw_text(s jsonb, k text, n int) returns text
language sql immutable set search_path = public, pg_temp as
$$ select trim(left(regexp_replace(coalesce(s->>k, ''), '[<>&"''`\\[:cntrl:]]', '', 'g'), n)) $$;

-- What a player owns, as {item: count}. Anything that isn't a plain item name and a number is dropped.
create or replace function public.dw_gear(s jsonb) returns jsonb
language sql immutable set search_path = public, pg_temp as $$
  select coalesce(jsonb_object_agg(key, n), '{}') from (
    select key, floor(least(1e6, greatest(1, case when jsonb_typeof(value) = 'number' then value::text::float8 else 0 end))) n
    from jsonb_each(case when jsonb_typeof(s->'gear') = 'object' then s->'gear' else '{}'::jsonb end)
    where key ~ '^[a-z0-9_]{1,40}$' and jsonb_typeof(value) = 'number' limit 200) x $$;

-- Did they rob me in the last 48 hours without being paid back?
create or replace function public.dw_owes(me uuid, them uuid) returns boolean
language sql stable set search_path = public, pg_temp as
$$ select exists(select 1 from dw_fights where attacker = them and defender = me and won and not avenged and at > now() - interval '48 hours') $$;

-- FAIR PLAY: why can't "me" attack "them"? '' means go ahead.
create or replace function public.dw_block(me public.dw_players, them public.dw_players) returns text
language sql stable set search_path = public, pg_temp as $$
  select case
    when me.id = them.id then 'self'
    when me.level < 5 then 'young'
    when them.level < 5 then 'kid'                                      -- beginners are off limits
    when them.seen < now() - interval '7 days' then 'gone'
    when (select count(*) from dw_fights where defender = them.id and won and at > now() - interval '24 hours') >= 3 then 'broken' -- robbed 3x a day at most
    when (select count(*) from dw_fights where attacker = me.id and defender = them.id and at > now() - interval '24 hours') >= 2 then 'twice'
    when (select count(*) from dw_fights where attacker = me.id and at > now() - interval '24 hours') >= 20 then 'tired'
    when dw_owes(me.id, them.id) then ''                                -- revenge goes through the shield
    when them.level < me.level - 10 then 'small'                        -- no bullying
    when them.shield_until > now() then 'shield'
    else '' end $$;

create or replace function public.dw_loot(me public.dw_players, them public.dw_players) returns float8
language sql stable set search_path = public, pg_temp as
$$ select floor(least(0.10 * them.cash, 2000.0 * me.level * me.level) * case when dw_owes(me.id, them.id) then 2 else 1 end) $$;

create or replace function public.dw_card(me public.dw_players, p public.dw_players) returns jsonb
language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('id', p.id, 'name', p.name, 'title', p.title, 'cartel', p.cartel, 'level', p.level,
    'power', p.power, 'defense', p.defense, 'influence', p.influence, 'crew', p.crew, 'bosses', p.bosses,
    'ego', p.ego, 'money', greatest(p.cash, p.money - greatest(0, (select coalesce(sum(f.loot), 0) from dw_fights f where f.defender = p.id and f.won and not f.defender_seen))), 'wins', p.wins, 'losses', p.losses, 'robbed', p.robbed, 'score', round(p.score),
    'ago', round(extract(epoch from now() - p.seen)), 'block', dw_block(me, p), 'owes', dw_owes(me.id, p.id), 'loot', dw_loot(me, p)) $$;

create or replace function public.dw_fight(f public.dw_fights, me uuid) returns jsonb
language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('id', f.id, 'mine', f.attacker = me, 'won', f.won, 'loot', f.loot, 'revenge', f.revenge,
    'who', (select name from dw_players where id = case when f.attacker = me then f.defender else f.attacker end)) $$;

create or replace function public.dw_hash(t text) returns text
language sql immutable set search_path = public, pg_temp as
$$ select encode(sha256(convert_to(coalesce(t, ''), 'UTF8')), 'hex') $$;

-- The code inside my invite link. Whoever opens it becomes my friend without asking.
create or replace function public.dw_invite(p public.dw_players) returns text
language sql stable set search_path = public, pg_temp as
$$ select left(dw_hash(p.id::text || 'invite' || p.joined::text), 12) $$;

create or replace function public.dw_pals(x uuid, y uuid) returns boolean
language sql stable set search_path = public, pg_temp as
$$ select exists(select 1 from dw_friends where ok and ((a = x and b = y) or (a = y and b = x))) $$;

-- My people: friends (with how many gifts I can still send each today), who asked me, who I asked, and gifts waiting
create or replace function public.dw_social(me public.dw_players) returns jsonb
language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('invite', dw_invite(me),
    'friends', (select coalesce(jsonb_agg(dw_card(me, p) || jsonb_build_object('left', 3 - least(3, (select count(*) from dw_gifts g where g.giver = me.id and g.taker = p.id and g.kind <> 'welcome' and g.at > now() - interval '24 hours'))) order by p.seen desc), '[]')
      from dw_players p where p.id in (select case when f.a = me.id then f.b else f.a end from dw_friends f where f.ok and me.id in (f.a, f.b))),
    'asks', (select coalesce(jsonb_agg(dw_card(me, p)), '[]') from (select q.* from dw_players q join dw_friends f on f.a = q.id where f.b = me.id and not f.ok order by f.at desc limit 20) p),
    'asked', (select coalesce(jsonb_agg(b), '[]') from dw_friends where a = me.id and not ok),
    'gifts', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'kind', g.kind, 'from', p.id, 'who', p.name, 'ego', p.ego) order by g.id), '[]')
      from (select * from dw_gifts where taker = me.id and not taken order by id limit 40) g join dw_players p on p.id = g.giver)) $$;

-- Saves my numbers. First call creates the player; after that the secret must match.
create or replace function public.dw_save(p_id uuid, p_secret text, s jsonb, p_ack bigint[]) returns public.dw_players
language plpgsql security definer set search_path = public, pg_temp as $$
declare me dw_players; h text := encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex'); owed float8;
begin
  if length(coalesce(p_secret, '')) < 20 then raise exception 'bad secret'; end if;
  insert into dw_players(id, secret) values (p_id, h) on conflict (id) do nothing;
  select * into me from dw_players where id = p_id for update;
  if me.secret <> h then raise exception 'bad secret'; end if;
  update dw_fights set attacker_seen = true where attacker = p_id and id = any(coalesce(p_ack, '{}'));
  update dw_fights set defender_seen = true where defender = p_id and id = any(coalesce(p_ack, '{}'));
  -- money already stolen that this phone doesn't know about yet
  select coalesce(sum(loot), 0) into owed from dw_fights where defender = p_id and won and not defender_seen;
  update dw_players set
    name = coalesce(nullif(dw_text(s, 'name', 18), ''), 'Boss'), title = dw_text(s, 'title', 24), cartel = dw_text(s, 'cartel', 24),
    level = greatest(1, dw_num(s, 'level', 200))::int, power = greatest(1, dw_num(s, 'power', 1e12)), defense = greatest(1, dw_num(s, 'defense', 1e12)),
    influence = dw_num(s, 'influence', 1e12), crew = dw_num(s, 'crew', 1e6)::int, bosses = dw_num(s, 'bosses', 6)::int,
    cash = greatest(0, dw_num(s, 'cash', 1e15) - owed), seen = now(),
    ego = regexp_replace(dw_text(s, 'ego', 30), '[^a-z0-9_]', '', 'g'), money = greatest(dw_num(s, 'cash', 1e15), dw_num(s, 'money', 1e16)), gear = case when s ? 'gear' then dw_gear(s) else gear end
  where id = p_id;
  -- SCORE: level counts most, everything else you built pushes you past people on your level
  update dw_players set score = 100 * level + 3 * sqrt(power) + 8 * sqrt(defense) + 4 * sqrt(influence) + 150 * bosses + 10 * least(wins, 100)
  where id = p_id returning * into me;
  return me;
end $$;

drop function if exists public.dw_sync(uuid, text, jsonb, bigint[], boolean); -- replaced by the version with saves
create or replace function public.dw_sync(p_id uuid, p_secret text, p_stats jsonb, p_ack bigint[], p_list boolean, p_save text default null, p_code text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare me dw_players;
begin
  me := dw_save(p_id, p_secret, p_stats, p_ack);
  -- the save travels together with the fights it already includes, so the two can never disagree
  if p_save is not null and length(p_save) between 2 and 400000 and length(coalesce(p_code, '')) >= 12 then
    insert into dw_saves as o (id, code, data, level) values (me.id, dw_hash(p_code), p_save, me.level)
    on conflict (id) do update set code = excluded.code, data = excluded.data, level = excluded.level, saved = now(),
      prev = case when excluded.level < o.level then o.data else o.prev end,
      prev_level = case when excluded.level < o.level then o.level else o.prev_level end;
  end if;
  return jsonb_build_object('social', dw_social(me), 'saved', (select extract(epoch from saved) from dw_saves where id = me.id),
    'me', dw_card(me, me) || jsonb_build_object('rank', 1 + (select count(*) from dw_players where score > me.score), 'players', (select count(*) from dw_players),
      'shield', greatest(0, round(extract(epoch from me.shield_until - now())))),
    'fights', (select coalesce(jsonb_agg(dw_fight(f, me.id) order by f.id), '[]') from
      (select * from dw_fights where (attacker = me.id and not attacker_seen) or (defender = me.id and not defender_seen) order by id limit 30) f),
    'owed', (select coalesce(jsonb_agg(dw_card(me, p)), '[]') from
      (select * from dw_players q where q.id in (select attacker from dw_fights where defender = me.id and won and not avenged and at > now() - interval '48 hours') limit 6) p),
    'board', case when p_list then (select coalesce(jsonb_agg(dw_card(me, p) order by p.score desc, p.joined), '[]') from
      (select * from dw_players order by score desc, joined limit 50) p) end,
    'targets', case when p_list then (select coalesce(jsonb_agg(dw_card(me, p)), '[]') from
      (select * from dw_players q where dw_block(me, q) = '' order by random() limit 12) p) end);
end $$;

create or replace function public.dw_attack(p_id uuid, p_secret text, p_stats jsonb, p_ack bigint[], p_target uuid) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare me dw_players; them dw_players; f dw_fights; why text; rev boolean; take float8; hit boolean;
begin
  -- one fight at a time: two people robbing the same player at once can't both slip past the limits
  perform pg_advisory_xact_lock(727274);
  me := dw_save(p_id, p_secret, p_stats, p_ack);
  select * into them from dw_players where id = p_target for update;
  if them.id is null then return jsonb_build_object('block', 'gone'); end if;
  why := dw_block(me, them);
  if why <> '' then return jsonb_build_object('block', why); end if;
  rev := dw_owes(me.id, them.id);
  take := dw_loot(me, them);
  hit := random() < me.power ^ 3 / (me.power ^ 3 + them.defense ^ 3);
  if not hit then take := 0; end if;
  insert into dw_fights(attacker, defender, won, loot, revenge) values (me.id, them.id, hit, take, rev) returning * into f;
  update dw_players set shield_until = now(), wins = wins + hit::int, losses = losses + (not hit)::int where id = me.id;
  if hit then
    update dw_players set cash = cash - take, robbed = robbed + 1, shield_until = now() + interval '4 hours' where id = them.id;
    update dw_fights set avenged = true where attacker = them.id and defender = me.id and won;
  end if;
  return jsonb_build_object('fight', dw_fight(f, me.id));
end $$;

-- Friends and gifts. what: add, join (from an invite link), no (refuse or remove), gift, took
create or replace function public.dw_crew(p_id uuid, p_secret text, p_what text, p_target uuid default null, p_x text default '') returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare me dw_players; them dw_players; why text := '';
begin
  select * into me from dw_players where id = p_id for update; -- one thing at a time per player
  if me.id is null or me.secret <> dw_hash(p_secret) then raise exception 'bad secret'; end if;
  select * into them from dw_players where id = p_target;
  if p_what = 'took' then
    update dw_gifts set taken = true where taker = me.id and id = any(string_to_array(regexp_replace(coalesce(p_x, ''), '[^0-9,]', '', 'g'), ',')::bigint[]);
  elsif them.id is null or them.id = me.id then why := 'gone';
  elsif p_what in ('add', 'join') and not dw_pals(me.id, them.id) then
    if (select count(*) from dw_friends where ok and me.id in (a, b)) >= 200 or (select count(*) from dw_friends where ok and them.id in (a, b)) >= 200 then why := 'full';
    elsif exists(select 1 from dw_friends where a = them.id and b = me.id) or (p_what = 'join' and p_x = dw_invite(them)) then
      delete from dw_friends where a = me.id and b = them.id;
      insert into dw_friends(a, b, ok) values (them.id, me.id, true) on conflict (a, b) do update set ok = true;
      -- a brand new player who came through a link: both get a welcome gift, once
      if p_what = 'join' and me.joined > now() - interval '2 days' and not exists(select 1 from dw_gifts where kind = 'welcome' and taker = me.id) then
        insert into dw_gifts(giver, taker, kind) values (me.id, them.id, 'welcome'), (them.id, me.id, 'welcome');
      end if;
    elsif (select count(*) from dw_friends where a = me.id and not ok) >= 30 then why := 'full';
    else insert into dw_friends(a, b) values (me.id, them.id) on conflict do nothing; end if;
  elsif p_what = 'no' then delete from dw_friends where (a = me.id and b = them.id) or (a = them.id and b = me.id);
  elsif p_what = 'gift' then
    if not dw_pals(me.id, them.id) then why := 'gone';
    elsif p_x not in ('cash', 'dope', 'gear', 'soup') then why := 'gone';
    elsif (select count(*) from dw_gifts where giver = me.id and taker = them.id and kind <> 'welcome' and at > now() - interval '24 hours') >= 3 then why := 'three';
    elsif (select count(*) from dw_gifts where taker = them.id and at > now() - interval '24 hours') >= 60 then why := 'pile';
    else insert into dw_gifts(giver, taker, kind) values (me.id, them.id, p_x); end if;
  end if;
  return dw_social(me) || jsonb_build_object('why', why);
end $$;

-- Look at somebody's gear and trophies (what their profile shows)
create or replace function public.dw_look(p_target uuid) returns jsonb
language sql stable security definer set search_path = public, pg_temp as
$$ select gear from dw_players where id = p_target $$;

-- Opens a saved game with its code. The new phone takes over, and the old one is signed out.
create or replace function public.dw_restore(p_code text, p_secret text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare s dw_saves;
begin
  if length(coalesce(p_code, '')) < 12 or length(coalesce(p_secret, '')) < 20 then return null; end if;
  select * into s from dw_saves where code = dw_hash(p_code) for update;
  if s.id is null then return null; end if;
  update dw_players set secret = dw_hash(p_secret) where id = s.id;
  return jsonb_build_object('id', s.id, 'save', s.data);
end $$;

revoke all on function public.dw_hash(text), public.dw_num(jsonb, text, float8), public.dw_text(jsonb, text, int), public.dw_gear(jsonb), public.dw_invite(public.dw_players), public.dw_pals(uuid, uuid), public.dw_social(public.dw_players), public.dw_owes(uuid, uuid),
  public.dw_block(public.dw_players, public.dw_players), public.dw_loot(public.dw_players, public.dw_players),
  public.dw_card(public.dw_players, public.dw_players), public.dw_fight(public.dw_fights, uuid),
  public.dw_save(uuid, text, jsonb, bigint[]) from public, anon, authenticated;
revoke all on function public.dw_sync(uuid, text, jsonb, bigint[], boolean, text, text), public.dw_attack(uuid, text, jsonb, bigint[], uuid), public.dw_restore(text, text), public.dw_look(uuid), public.dw_crew(uuid, text, text, uuid, text) from public;
grant execute on function public.dw_sync(uuid, text, jsonb, bigint[], boolean, text, text), public.dw_attack(uuid, text, jsonb, bigint[], uuid), public.dw_restore(text, text), public.dw_look(uuid), public.dw_crew(uuid, text, text, uuid, text) to anon, authenticated;
notify pgrst, 'reload schema';
select 'Dope Wars is ready' as result;
