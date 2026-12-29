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

-- HELP: a small thing somebody is missing. BOUNTIES: paid hits. OPS: one-time codes, so a lost connection never pays twice.
alter table public.dw_gifts add column if not exists x text not null default '';
create table if not exists public.dw_help(
  id bigint generated always as identity primary key, asker uuid not null references public.dw_players(id) on delete cascade,
  item text not null, need int not null, got int not null default 0, at timestamptz not null default now());
create index if not exists dw_help_asker on public.dw_help(asker, at);
create table if not exists public.dw_helped(
  id bigint generated always as identity primary key, help bigint not null references public.dw_help(id) on delete cascade,
  helper uuid not null references public.dw_players(id) on delete cascade, at timestamptz not null default now());
create index if not exists dw_helped_by on public.dw_helped(helper, at);
create table if not exists public.dw_bounties(
  id bigint generated always as identity primary key, poster uuid not null references public.dw_players(id) on delete cascade,
  target uuid not null references public.dw_players(id) on delete cascade, amount float8 not null,
  at timestamptz not null default now(), closed boolean not null default false, hunter uuid);
create index if not exists dw_bounties_target on public.dw_bounties(target) where not closed;
create table if not exists public.dw_ops(player uuid not null references public.dw_players(id) on delete cascade, code text not null, at timestamptz not null default now(), primary key (player, code));

-- CARTELS: money and arsenal belong to the cartel. Only the boss spends them.
create table if not exists public.dw_items(id text primary key, atk float8 not null, def float8 not null, price float8 not null);
create table if not exists public.dw_cartels(
  id bigint generated always as identity primary key, name text not null, boss uuid not null references public.dw_players(id),
  cash float8 not null default 0, stock jsonb not null default '{}', walls int not null default 0, war int not null default 0, rooms int not null default 0,
  open boolean not null default true, glory int not null default 1000, wins int not null default 0, losses int not null default 0,
  shield_until timestamptz not null default now(), paid_at timestamptz not null default now() - interval '2 days', founded timestamptz not null default now());
create unique index if not exists dw_cartels_name on public.dw_cartels(lower(name));
create table if not exists public.dw_members(
  player uuid primary key references public.dw_players(id) on delete cascade, cartel bigint not null references public.dw_cartels(id) on delete cascade,
  given float8 not null default 0, today float8 not null default 0, day date not null default current_date, joined timestamptz not null default now());
create index if not exists dw_members_cartel on public.dw_members(cartel);
create table if not exists public.dw_asks(cartel bigint not null references public.dw_cartels(id) on delete cascade, player uuid not null references public.dw_players(id) on delete cascade, at timestamptz not null default now(), primary key (cartel, player));
create table if not exists public.dw_wars(
  id bigint generated always as identity primary key, a bigint not null references public.dw_cartels(id) on delete cascade, b bigint not null references public.dw_cartels(id) on delete cascade,
  striker uuid, won boolean not null, loot float8 not null default 0, avenged boolean not null default false, at timestamptz not null default now());
create index if not exists dw_wars_a on public.dw_wars(a, at);
create index if not exists dw_wars_b on public.dw_wars(b, at);
create table if not exists public.dw_clog(id bigint generated always as identity primary key, cartel bigint not null references public.dw_cartels(id) on delete cascade, txt text not null, at timestamptz not null default now());
create index if not exists dw_clog_c on public.dw_clog(cartel, id desc);
insert into public.dw_items(id, atk, def, price) values
  ('bat',1,0,1500),
  ('knife',3,0,4200),
  ('brass_knuckles',2,0,2800),
  ('pistol',9,0,11500),
  ('revolver',13,0,15500),
  ('shotgun',18,0,20500),
  ('katana',22,0,24500),
  ('uzi',30,0,32500),
  ('crossbow',42,0,44500),
  ('grenade',65,0,67000),
  ('mp5',88,0,89000),
  ('rpg',130,0,128000),
  ('ak47',175,0,170000),
  ('flame',230,0,218000),
  ('sniper',300,0,282000),
  ('m2b',420,0,510000),
  ('minigun',700,0,1000000),
  ('tank',1500,500,5100000),
  ('warjet',3500,1000,20000000),
  ('helmet',0,3,2100),
  ('vest',0,5,3500),
  ('stab_vest',0,7,4800),
  ('tactical_gloves',0,9,6100),
  ('forearm_guards',0,11,7400),
  ('combat_boots',0,14,9400),
  ('bodyarmour',0,17,11400),
  ('kevlar_gloves',0,21,14000),
  ('kevlar',0,28,18600),
  ('ballistic_mask',0,33,52500),
  ('shield',3,48,35600),
  ('tactical_helmet',0,70,46200),
  ('spider_silk_vest',0,105,111400),
  ('ceramic_plate',0,150,96000),
  ('exosuit',18,260,245200),
  ('reactive_armor',12,420,267700),
  ('car',6,1,12000),
  ('motorbike',12,0,18000),
  ('suv',20,13,80000),
  ('van',10,22,120000),
  ('boat',80,10,200000),
  ('muscle_car',150,15,380000),
  ('sports_car',100,15,450000),
  ('chopper',200,80,1200000),
  ('drone',400,40,1500000),
  ('sub',200,80,1600000),
  ('destroyer',400,100,3200000),
  ('stealth',800,500,25000000),
  ('aircraft_carrier',2000,2000,120000000)
on conflict (id) do update set atk = excluded.atk, def = excluded.def, price = excluded.price;
alter table public.dw_help enable row level security; alter table public.dw_helped enable row level security; alter table public.dw_bounties enable row level security;
alter table public.dw_ops enable row level security; alter table public.dw_items enable row level security; alter table public.dw_cartels enable row level security;
alter table public.dw_members enable row level security; alter table public.dw_asks enable row level security; alter table public.dw_wars enable row level security; alter table public.dw_clog enable row level security;
revoke all on public.dw_help, public.dw_helped, public.dw_bounties, public.dw_ops, public.dw_items, public.dw_cartels, public.dw_members, public.dw_asks, public.dw_wars, public.dw_clog from public, anon, authenticated;

-- Nobody touches the tables directly. The game may only call dw_sync, dw_attack, dw_crew, dw_gang, dw_look and dw_restore below.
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
    when (select count(*) from dw_fights where attacker = me.id and defender = them.id and at > now() - interval '24 hours') >= 5 then 'twice'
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
  select jsonb_build_object('id', p.id, 'name', p.name, 'title', p.title, 'cartel', coalesce((select c.name from dw_cartels c join dw_members m on m.cartel = c.id where m.player = p.id), ''), 'cid', (select m.cartel from dw_members m where m.player = p.id), 'level', p.level,
    'bounty', (select coalesce(sum(b.amount), 0) from dw_bounties b where b.target = p.id and not b.closed and b.at > now() - interval '72 hours'),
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
    'friends', (select coalesce(jsonb_agg(dw_card(me, p) || jsonb_build_object('left', 3 - least(3, (select count(*) from dw_gifts g where g.giver = me.id and g.taker = p.id and g.kind in ('cash', 'dope', 'gear', 'soup', 'word', 'pack') and g.at > now() - interval '24 hours'))) order by p.seen desc), '[]')
      from dw_players p where p.id in (select case when f.a = me.id then f.b else f.a end from dw_friends f where f.ok and me.id in (f.a, f.b))),
    'asks', (select coalesce(jsonb_agg(dw_card(me, p)), '[]') from (select q.* from dw_players q join dw_friends f on f.a = q.id where f.b = me.id and not f.ok order by f.at desc limit 20) p),
    'asked', (select coalesce(jsonb_agg(b), '[]') from dw_friends where a = me.id and not ok),
    'gifts', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'kind', g.kind, 'x', g.x, 'from', p.id, 'who', p.name, 'ego', p.ego) order by g.id), '[]')
      from (select * from dw_gifts where taker = me.id and not taken order by id limit 40) g join dw_players p on p.id = g.giver),
    -- what my friends are missing, and what I asked for
    'help', (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'item', h.item, 'need', h.need, 'got', h.got, 'from', p.id, 'who', p.name, 'ego', p.ego) order by h.id desc), '[]')
      from dw_help h join dw_players p on p.id = h.asker where h.got < h.need and h.at > now() - interval '48 hours' and dw_pals(me.id, h.asker)),
    'asked4', (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'item', h.item, 'need', h.need, 'got', h.got) order by h.id desc), '[]') from dw_help h where h.asker = me.id and h.got < h.need and h.at > now() - interval '48 hours'),
    'askleft', 3 - least(3, (select count(*) from dw_help where asker = me.id and at > now() - interval '24 hours')),
    'helpleft', 10 - least(10, (select count(*) from dw_helped where helper = me.id and at > now() - interval '24 hours')),
    'got', (select count(*) from dw_gifts where taker = me.id and kind in ('cash', 'dope', 'gear', 'soup', 'word', 'pack') and at > now() - interval '24 hours'),
    'myhits', (select coalesce(jsonb_agg(jsonb_build_object('target', b.target, 'amount', b.amount)), '[]') from dw_bounties b where b.poster = me.id and not b.closed and b.at > now() - interval '72 hours')) $$;

-- One-time codes: true the first time, false when the phone only repeats itself
create or replace function public.dw_once(p uuid, c text) returns boolean
language plpgsql set search_path = public, pg_temp as $$
begin
  if length(coalesce(c, '')) < 8 then return false; end if;
  delete from dw_ops where player = p and at < now() - interval '14 days';
  insert into dw_ops(player, code) values (p, left(c, 40)) on conflict do nothing;
  return found;
end $$;

-- LEAGUE: only the money the cartel holds counts. 0 Corner, 1 Block, 2 City, 3 Nation, 4 Continental, 5 Worldwide
create or replace function public.dw_league(c float8) returns int language sql immutable set search_path = public, pg_temp as
$$ select (c >= 1e6)::int + (c >= 1e7)::int + (c >= 1e8)::int + (c >= 1e9)::int + (c >= 1e10)::int $$;

create or replace function public.dw_cap(c public.dw_cartels) returns int language sql immutable set search_path = public, pg_temp as $$ select 10 + 5 * c.rooms $$;

-- Attack and defense: the whole arsenal plus a quarter of what every member brings
create or replace function public.dw_force(c public.dw_cartels, out atk float8, out def float8)
language sql stable set search_path = public, pg_temp as $$
  select (1 + 0.1 * c.war) * (a.atk + 0.25 * m.p), (1 + 0.1 * c.walls) * (a.def + 0.25 * m.d) from
    (select coalesce(sum(i.atk * k.value::float8), 0) atk, coalesce(sum(i.def * k.value::float8), 0) def from jsonb_each_text(c.stock) k join dw_items i on i.id = k.key) a,
    (select coalesce(sum(p.power), 1) p, coalesce(sum(p.defense), 1) d from dw_members x join dw_players p on p.id = x.player where x.cartel = c.id) m $$;

create or replace function public.dw_cowes(mine bigint, them bigint) returns boolean language sql stable set search_path = public, pg_temp as
$$ select exists(select 1 from dw_wars where a = them and b = mine and won and not avenged and at > now() - interval '48 hours') $$;

create or replace function public.dw_cblock(me public.dw_players, mine public.dw_cartels, t public.dw_cartels) returns text
language sql stable set search_path = public, pg_temp as $$
  select case
    when mine.id is null then 'none' when mine.id = t.id then 'self'
    when (select count(*) from dw_wars where striker = me.id and at > now() - interval '24 hours') >= 3 then 'you'
    when (select count(*) from dw_wars where a = mine.id and at > now() - interval '24 hours') >= least(15, 3 + (select count(*) from dw_members where cartel = mine.id)) then 'tired'
    when (select count(*) from dw_wars where a = mine.id and b = t.id and at > now() - interval '24 hours') >= 5 then 'five'
    when (select count(*) from dw_wars where b = t.id and won and at > now() - interval '24 hours') >= 4 then 'broken'
    when dw_cowes(mine.id, t.id) then ''
    when dw_league(t.cash) < dw_league(mine.cash) then 'small'
    when t.shield_until > now() then 'shield' else '' end $$;

create or replace function public.dw_cloot(mine public.dw_cartels, t public.dw_cartels) returns float8 language sql stable set search_path = public, pg_temp as
$$ select floor(least(0.08 * t.cash * case when dw_cowes(mine.id, t.id) then 1.5 else 1 end, greatest(1e6, 2 * mine.cash))) $$;

create or replace function public.dw_gcard(me public.dw_players, mine public.dw_cartels, c public.dw_cartels) returns jsonb
language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('id', c.id, 'name', c.name, 'boss', b.name, 'bossId', b.id, 'ego', b.ego, 'money', c.cash, 'league', dw_league(c.cash), 'glory', c.glory, 'wins', c.wins, 'losses', c.losses,
    'atk', round(f.atk), 'def', round(f.def), 'n', (select count(*) from dw_members where cartel = c.id), 'cap', dw_cap(c), 'open', c.open,
    'asked', exists(select 1 from dw_asks where cartel = c.id and player = me.id), 'mine', c.id = mine.id,
    'block', dw_cblock(me, mine, c), 'owes', coalesce(dw_cowes(mine.id, c.id), false), 'loot', case when mine.id is null then 0 else dw_cloot(mine, c) end)
  from dw_players b, dw_force(c) f where b.id = c.boss $$;

create or replace function public.dw_people(me public.dw_players, c bigint) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(dw_card(me, p) || jsonb_build_object('given', m.given, 'boss', p.id = g.boss) order by p.id = g.boss desc, m.given desc), '[]')
  from dw_members m join dw_players p on p.id = m.player join dw_cartels g on g.id = m.cartel where m.cartel = c $$;

-- My own cartel, from the inside
create or replace function public.dw_home(me public.dw_players) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select dw_gcard(me, c, c) || jsonb_build_object('isBoss', c.boss = me.id, 'given', m.given, 'daily', 20000.0 * least(me.level, 60) ^ 2 - case when m.day = current_date then m.today else 0 end,
    'stock', c.stock, 'walls', c.walls, 'war', c.war, 'rooms', c.rooms, 'people', dw_people(me, c.id), 'shield', greatest(0, round(extract(epoch from c.shield_until - now()))),
    'payday', c.paid_at < now() - interval '20 hours', 'mywars', 3 - least(3, (select count(*) from dw_wars where striker = me.id and at > now() - interval '24 hours')),
    'rank', 1 + (select count(*) from dw_cartels o where (dw_league(o.cash), o.glory) > (dw_league(c.cash), c.glory)),
    'asks', case when c.boss = me.id then (select coalesce(jsonb_agg(dw_card(me, p)), '[]') from dw_asks a join dw_players p on p.id = a.player where a.cartel = c.id) else '[]' end,
    'log', (select coalesce(jsonb_agg(jsonb_build_object('t', l.txt, 'ago', round(extract(epoch from now() - l.at))) order by l.id desc), '[]') from (select * from dw_clog where cartel = c.id order by id desc limit 15) l))
  from dw_members m join dw_cartels c on c.id = m.cartel where m.player = me.id $$;

create or replace function public.dw_board(me public.dw_players) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(dw_gcard(me, mine, c) order by dw_league(c.cash) desc, c.glory desc, c.id), '[]')
  from (select * from dw_cartels order by dw_league(cash) desc, glory desc, id limit 50) c left join dw_cartels mine on mine.id = (select cartel from dw_members where player = me.id) $$;

create or replace function public.dw_short(n float8) returns text language sql immutable set search_path = public, pg_temp as
$$ select '$' || case when n >= 1e9 then round((n / 1e9)::numeric, 1) || 'b' when n >= 1e6 then round((n / 1e6)::numeric, 1) || 'm' when n >= 1e4 then round((n / 1e3)::numeric) || 'k' else round(n::numeric)::text end $$;

-- Somebody is out: the boss's chair goes to whoever gave most. An empty cartel closes.
create or replace function public.dw_out(p uuid) returns void language plpgsql set search_path = public, pg_temp as $$
declare c dw_cartels; heir uuid;
begin
  select g.* into c from dw_cartels g join dw_members m on m.cartel = g.id where m.player = p for update of g;
  if c.id is null then return; end if;
  delete from dw_members where player = p;
  if c.boss = p then
    select player into heir from dw_members where cartel = c.id order by given desc, joined limit 1;
    if heir is null then delete from dw_cartels where id = c.id; return; end if;
    update dw_cartels set boss = heir where id = c.id;
    insert into dw_clog(cartel, txt) select c.id, name || ' is the new boss' from dw_players where id = heir;
  end if;
end $$;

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
    name = coalesce(nullif(dw_text(s, 'name', 18), ''), 'Boss'), title = dw_text(s, 'title', 24), cartel = '',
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
  -- nobody took the job in three days: the money comes back
  with old as (update dw_bounties set closed = true where poster = me.id and not closed and at <= now() - interval '72 hours' returning amount)
    insert into dw_gifts(giver, taker, kind, x) select me.id, me.id, 'refund', amount::bigint::text from old;
  -- a boss who is gone for two weeks loses the chair to whoever gave most
  update dw_cartels c set boss = (select m.player from dw_members m join dw_players p on p.id = m.player where m.cartel = c.id and p.seen > now() - interval '7 days' order by m.given desc limit 1)
    where c.id = (select cartel from dw_members where player = me.id) and (select seen from dw_players where id = c.boss) < now() - interval '14 days';
  return jsonb_build_object('social', dw_social(me), 'cartel', dw_home(me), 'cartels', case when p_list then dw_board(me) end,
    'hits', case when p_list then (select coalesce(jsonb_agg(dw_card(me, p) order by z.s desc), '[]') from
      (select target, sum(amount) s from dw_bounties where not closed and at > now() - interval '72 hours' group by target order by 2 desc limit 20) z join dw_players p on p.id = z.target) end,
    'saved', (select extract(epoch from saved) from dw_saves where id = me.id),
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
    -- paid hits: everything on his head that I didn't put there myself
    with won as (update dw_bounties set closed = true, hunter = me.id where target = them.id and poster <> me.id and not closed and at > now() - interval '72 hours' returning amount, poster),
      told as (insert into dw_gifts(giver, taker, kind, x) select me.id, poster, 'done', them.name from won)
      insert into dw_gifts(giver, taker, kind, x) select them.id, me.id, 'bounty', sum(amount)::bigint::text from won having count(*) > 0;
  end if;
  return jsonb_build_object('fight', dw_fight(f, me.id), 'social', dw_social(me));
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
  elsif p_what = 'ask' then -- item:count
    if p_x !~ '^[a-z0-9_]{1,30}:[1-5]$' then why := 'gone';
    elsif (select count(*) from dw_help where asker = me.id and at > now() - interval '24 hours') >= 3 then why := 'askmax';
    elsif exists(select 1 from dw_help where asker = me.id and item = split_part(p_x, ':', 1) and got < need and at > now() - interval '48 hours') then why := 'askdup';
    else insert into dw_help(asker, item, need) values (me.id, split_part(p_x, ':', 1), split_part(p_x, ':', 2)::int); end if;
  elsif them.id is null or them.id = me.id then why := 'gone';
  elsif p_what = 'help' then
    if not dw_pals(me.id, them.id) or p_x !~ '^[0-9]{1,15}$' then why := 'gone';
    elsif (select count(*) from dw_helped where helper = me.id and at > now() - interval '24 hours') >= 10 then why := 'helpmax';
    else
      update dw_help set got = got + 1 where id = p_x::bigint and asker = them.id and got < need and at > now() - interval '48 hours';
      if not found then why := 'helplate';
      else insert into dw_helped(help, helper) values (p_x::bigint, me.id);
        insert into dw_gifts(giver, taker, kind, x) select me.id, them.id, 'help', item from dw_help where id = p_x::bigint; end if;
    end if;
  elsif p_what = 'hit' then -- amount:code
    if p_x !~ '^[0-9]{1,15}:[a-z0-9]{8,40}$' then why := 'gone';
    elsif exists(select 1 from dw_ops where player = me.id and code = split_part(p_x, ':', 2)) then why := ''; -- it already went through
    elsif me.level < 5 then why := 'hityoung'; elsif them.level < 5 then why := 'hitkid';
    elsif (select count(*) from dw_bounties where poster = me.id and at > now() - interval '24 hours') >= 3 then why := 'hitmax';
    elsif split_part(p_x, ':', 1)::float8 < 100.0 * them.level ^ 2 or split_part(p_x, ':', 1)::float8 > 5000.0 * least(me.level, 60) ^ 2 then why := 'hitsum';
    elsif dw_once(me.id, split_part(p_x, ':', 2)) then insert into dw_bounties(poster, target, amount) values (me.id, them.id, split_part(p_x, ':', 1)::float8); end if;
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
    elsif p_x not in ('cash', 'dope', 'gear', 'soup', 'word', 'pack') then why := 'gone';
    elsif (select count(*) from dw_gifts where giver = me.id and taker = them.id and kind in ('cash', 'dope', 'gear', 'soup', 'word', 'pack') and at > now() - interval '24 hours') >= 3 then why := 'three';
    elsif (select count(*) from dw_gifts where taker = them.id and kind in ('cash', 'dope', 'gear', 'soup', 'word', 'pack') and at > now() - interval '24 hours') >= 30 then why := 'pile';
    else insert into dw_gifts(giver, taker, kind) values (me.id, them.id, p_x); end if;
  end if;
  return dw_social(me) || jsonb_build_object('why', why);
end $$;

-- CARTELS from the phone. what: found, join, leave, give, spend, payday, yes, no, kick, door, pass, war, look
create or replace function public.dw_gang(p_id uuid, p_secret text, p_what text, p_target text default '', p_x jsonb default '{}', p_code text default '') returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare me dw_players; them dw_players; c dw_cartels; t dw_cartels; m dw_members; why text := ''; v float8 := 0; q float8; n int; fa record; fd record; win boolean; ex float8; gl int; extra jsonb := '{}'; nm text;
begin
  perform pg_advisory_xact_lock(727275); -- one cartel move at a time, so money can't be spent twice
  select * into me from dw_players where id = p_id for update;
  if me.id is null or me.secret <> dw_hash(p_secret) then raise exception 'bad secret'; end if;
  if jsonb_typeof(coalesce(p_x, '{}')) <> 'object' then p_x := '{}'; end if;
  select * into m from dw_members where player = me.id;
  select * into c from dw_cartels where id = m.cartel for update;
  if p_target ~ '^[0-9]{1,15}$' then select * into t from dw_cartels where id = p_target::bigint for update; end if;
  if p_target ~ '^[0-9a-f-]{36}$' then select * into them from dw_players where id = p_target::uuid; end if;

  if p_what = 'look' then
    if t.id is null then why := 'cgone'; else extra := jsonb_build_object('look', dw_gcard(me, c, t) || jsonb_build_object('people', dw_people(me, t.id),
      'arms', (select coalesce(jsonb_object_agg(key, value), '{}') from jsonb_each(t.stock)))); end if;

  elsif p_what = 'found' then
    nm := dw_text(p_x, 'name', 24);
    if c.id is not null then why := 'cin'; elsif length(nm) < 3 then why := 'cname';
    elsif exists(select 1 from dw_cartels where lower(name) = lower(nm)) then why := 'ctaken';
    else insert into dw_cartels(name, boss) values (nm, me.id) returning * into c;
      insert into dw_members(player, cartel) values (me.id, c.id); delete from dw_asks where player = me.id;
      insert into dw_clog(cartel, txt) values (c.id, me.name || ' started the cartel'); end if;

  elsif p_what = 'join' then
    if c.id is not null then why := 'cin'; elsif t.id is null then why := 'cgone'; elsif me.level < 5 then why := 'cyoung';
    elsif (select count(*) from dw_members where cartel = t.id) >= dw_cap(t) then why := 'cfull';
    elsif t.open then insert into dw_members(player, cartel) values (me.id, t.id); delete from dw_asks where player = me.id;
      insert into dw_clog(cartel, txt) values (t.id, me.name || ' joined');
    else insert into dw_asks(cartel, player) values (t.id, me.id) on conflict do nothing; end if;

  elsif c.id is null then why := 'cout';

  elsif p_what = 'leave' then insert into dw_clog(cartel, txt) values (c.id, me.name || ' left'); perform dw_out(me.id);

  elsif p_what = 'give' then
    if exists(select 1 from dw_ops where player = me.id and code = p_code) then why := '';
    else
      v := floor(dw_num(p_x, 'cash', 1e15));
      if exists(select 1 from jsonb_each(dw_gear(jsonb_build_object('gear', p_x->'gear'))) g left join dw_items i on i.id = g.key where i.id is null or g.value::text::float8 > 1000) then why := 'cgear'; end if;
      select v + coalesce(sum(i.price * g.value::text::float8), 0) into q from jsonb_each(dw_gear(jsonb_build_object('gear', p_x->'gear'))) g join dw_items i on i.id = g.key;
      if why <> '' then null; elsif q <= 0 then why := 'cnothing';
      elsif (q + case when m.day = current_date then m.today else 0 end > 20000.0 * least(me.level, 60) ^ 2) then why := 'cdaily';
      elsif dw_once(me.id, p_code) then
        update dw_cartels set cash = cash + v, stock = (select coalesce(jsonb_object_agg(key, s), '{}') from (select key, sum(value::float8) s from
          (select * from jsonb_each_text(c.stock) union all select * from jsonb_each_text(dw_gear(jsonb_build_object('gear', p_x->'gear')))) z group by key) y) where id = c.id;
        update dw_members set given = given + q, today = case when day = current_date then today else 0 end + q, day = current_date where player = me.id;
        insert into dw_clog(cartel, txt) values (c.id, me.name || ' gave ' || case when v > 0 then dw_short(v) else '' end || case when v > 0 and q > v then ' and ' else '' end || case when q > v then 'gear worth ' || dw_short(q - v) else '' end);
      end if;
    end if;

  elsif p_what = 'war' then
    if t.id is null then why := 'cgone'; else why := dw_cblock(me, c, t); if why <> '' then why := 'w' || why; end if; end if;
    if why = '' then
      select * into fa from dw_force(c); select * into fd from dw_force(t);
      win := random() < (fa.atk + 0.75 * me.power) ^ 3 / ((fa.atk + 0.75 * me.power) ^ 3 + fd.def ^ 3);
      ex := 1 / (1 + 10 ^ ((t.glory - c.glory) / 400.0)); v := case when win then dw_cloot(c, t) else 0 end;
      gl := greatest(1, round(40 * case when win then 1 - ex else ex end));
      n := (select count(*) from dw_members where cartel = c.id);
      update dw_wars set avenged = true where win and a = t.id and b = c.id and won;
      insert into dw_wars(a, b, striker, won, loot) values (c.id, t.id, me.id, win, v);
      if win then -- 70% to the cartel, 15% to whoever led it, 15% shared by the others
        update dw_cartels set cash = cash + floor(v * case when n > 1 then 0.7 else 0.85 end), glory = glory + gl, wins = wins + 1, shield_until = now() where id = c.id;
        update dw_cartels set cash = greatest(0, cash - v), glory = greatest(0, glory - gl), losses = losses + 1, shield_until = now() + interval '4 hours' where id = t.id;
        insert into dw_gifts(giver, taker, kind, x) select me.id, player, case when player = me.id then 'led' else 'spoils' end, floor(case when player = me.id then v * 0.15 else v * 0.15 / (n - 1) end)::bigint::text from dw_members where cartel = c.id;
        insert into dw_clog(cartel, txt) values (c.id, me.name || ' led a hit on ' || t.name || ' and took ' || dw_short(v)), (t.id, c.name || ' hit us and took ' || dw_short(v));
      else
        update dw_cartels set glory = greatest(0, glory - gl), losses = losses + 1, shield_until = now() where id = c.id;
        update dw_cartels set glory = glory + gl, wins = wins + 1 where id = t.id;
        insert into dw_clog(cartel, txt) values (c.id, me.name || ' led a hit on ' || t.name || ' and it went wrong'), (t.id, 'We threw ' || c.name || ' out the window');
      end if;
      extra := jsonb_build_object('war', jsonb_build_object('won', win, 'loot', v, 'glory', gl, 'name', t.name, 'atk', round(fa.atk + 0.75 * me.power), 'def', round(fd.def)));
    end if;

  -- from here on only the boss
  elsif c.boss <> me.id then why := 'cboss';
  elsif p_what = 'door' then update dw_cartels set open = not open where id = c.id;
  elsif p_what in ('yes', 'no') then
    if p_what = 'yes' and exists(select 1 from dw_asks where cartel = c.id and player = them.id) then
      if (select count(*) from dw_members where cartel = c.id) >= dw_cap(c) then why := 'cfull';
      elsif exists(select 1 from dw_members where player = them.id) then why := 'celse';
      else insert into dw_members(player, cartel) values (them.id, c.id); insert into dw_clog(cartel, txt) values (c.id, them.name || ' joined'); end if;
    end if;
    if why <> 'cfull' then delete from dw_asks where cartel = c.id and player = them.id; end if;
  elsif p_what = 'kick' then
    if them.id = me.id then why := 'cboss'; elsif exists(select 1 from dw_members where player = them.id and cartel = c.id) then
      delete from dw_members where player = them.id; insert into dw_clog(cartel, txt) values (c.id, them.name || ' was shown the door'); end if;
  elsif p_what = 'pass' then
    if exists(select 1 from dw_members where player = them.id and cartel = c.id) then update dw_cartels set boss = them.id where id = c.id; insert into dw_clog(cartel, txt) values (c.id, them.name || ' is the new boss'); end if;
  elsif p_what in ('spend', 'payday') and exists(select 1 from dw_ops where player = me.id and code = p_code) then why := '';
  elsif p_what = 'spend' then
    nm := p_x->>'k'; n := greatest(1, least(100, dw_num(p_x, 'n', 100)::int));
    q := case nm when 'walls' then case when c.walls < 10 then 250000 * 2.5 ^ c.walls end when 'war' then case when c.war < 10 then 250000 * 2.5 ^ c.war end
      when 'rooms' then case when c.rooms < 4 then 500000 * 4.0 ^ c.rooms end when 'arms' then (select price * n from dw_items where id = p_x->>'id') end;
    q := ceil(q);
    if q is null then why := 'cmaxed'; elsif q > c.cash then why := 'cpoor';
    elsif dw_once(me.id, p_code) then
      update dw_cartels set cash = cash - q, walls = walls + (nm = 'walls')::int, war = war + (nm = 'war')::int, rooms = rooms + (nm = 'rooms')::int,
        stock = case when nm = 'arms' then stock || jsonb_build_object(p_x->>'id', coalesce((stock->>(p_x->>'id'))::float8, 0) + n) else stock end where id = c.id;
      insert into dw_clog(cartel, txt) values (c.id, 'The boss spent ' || dw_short(q) || ' on ' || case nm when 'walls' then 'walls' when 'war' then 'the war room' when 'rooms' then 'more beds' else 'the arsenal' end);
    end if;
  elsif p_what = 'payday' then
    v := floor(dw_num(p_x, 'cash', 1e15)); n := (select count(*) from dw_members where cartel = c.id);
    if c.paid_at > now() - interval '20 hours' then why := 'cpaid'; elsif v > c.cash / 2 or v < n * 100 then why := 'chalf';
    elsif dw_once(me.id, p_code) then
      update dw_cartels set cash = cash - v, paid_at = now() where id = c.id;
      insert into dw_gifts(giver, taker, kind, x) select me.id, player, 'payday', floor(v / n)::bigint::text from dw_members where cartel = c.id;
      insert into dw_clog(cartel, txt) values (c.id, 'Payday: ' || dw_short(v / n) || ' for everybody');
    end if;
  else why := 'cgone'; end if;
  return jsonb_build_object('why', why, 'cartel', dw_home(me), 'cartels', dw_board(me), 'social', dw_social(me)) || extra;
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
  public.dw_save(uuid, text, jsonb, bigint[]), public.dw_once(uuid, text), public.dw_league(float8), public.dw_cap(public.dw_cartels), public.dw_force(public.dw_cartels), public.dw_cowes(bigint, bigint),
  public.dw_cblock(public.dw_players, public.dw_cartels, public.dw_cartels), public.dw_cloot(public.dw_cartels, public.dw_cartels), public.dw_gcard(public.dw_players, public.dw_cartels, public.dw_cartels),
  public.dw_people(public.dw_players, bigint), public.dw_home(public.dw_players), public.dw_board(public.dw_players), public.dw_short(float8), public.dw_out(uuid) from public, anon, authenticated;
revoke all on function public.dw_sync(uuid, text, jsonb, bigint[], boolean, text, text), public.dw_attack(uuid, text, jsonb, bigint[], uuid), public.dw_restore(text, text), public.dw_look(uuid), public.dw_crew(uuid, text, text, uuid, text), public.dw_gang(uuid, text, text, text, jsonb, text) from public;
grant execute on function public.dw_sync(uuid, text, jsonb, bigint[], boolean, text, text), public.dw_attack(uuid, text, jsonb, bigint[], uuid), public.dw_restore(text, text), public.dw_look(uuid), public.dw_crew(uuid, text, text, uuid, text), public.dw_gang(uuid, text, text, text, jsonb, text) to anon, authenticated;
notify pgrst, 'reload schema';
select 'Dope Wars is ready, version 28' as result;
