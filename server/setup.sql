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
drop table if exists public.dw_wars; -- the quick robberies of version 28, replaced by real wars
alter table public.dw_cartels add column if not exists hand uuid; -- the boss's Right Hand may declare too
-- RUMBLES: a declares war on b. prep (12 h, people sign up), fight (24 h, 3 attacks each), then done. off: tribute was paid
create table if not exists public.dw_rumbles(
  id bigint generated always as identity primary key, a bigint not null references public.dw_cartels(id) on delete cascade, b bigint not null references public.dw_cartels(id) on delete cascade,
  state text not null default 'prep', at timestamptz not null default now(), fight_at timestamptz not null default now() + interval '12 hours', end_at timestamptz not null default now() + interval '36 hours',
  accepted boolean not null default false, payback boolean not null default false, sa int not null default 0, sb int not null default 0, winner bigint, loot float8 not null default 0, glory int not null default 0);
create index if not exists dw_rumbles_a on public.dw_rumbles(a, id desc);
create index if not exists dw_rumbles_b on public.dw_rumbles(b, id desc);
create table if not exists public.dw_fighters(
  rumble bigint not null references public.dw_rumbles(id) on delete cascade, player uuid not null references public.dw_players(id) on delete cascade, cartel bigint not null,
  auto boolean not null default false, atk float8 not null default 0, hold float8 not null default 0, val int not null default 0, weak int not null default 0, down boolean not null default false,
  pts int not null default 0, left_ int not null default 3, cut float8 not null default 0, at timestamptz not null default now(), primary key (rumble, player));
create table if not exists public.dw_blows(
  id bigint generated always as identity primary key, rumble bigint not null references public.dw_rumbles(id) on delete cascade,
  who uuid not null references public.dw_players(id) on delete cascade, target uuid not null references public.dw_players(id) on delete cascade, won boolean not null, pts int not null, at timestamptz not null default now());
create index if not exists dw_blows_r on public.dw_blows(rumble, id desc);
create table if not exists public.dw_clog(id bigint generated always as identity primary key, cartel bigint not null references public.dw_cartels(id) on delete cascade, txt text not null, at timestamptz not null default now());
create index if not exists dw_clog_c on public.dw_clog(cartel, id desc);
-- TURF: who runs each city. LOOKS: what a cartel can hang on its door and spray on its walls
alter table public.dw_cartels add column if not exists crest text not null default 'dice';
alter table public.dw_cartels add column if not exists tag text not null default 'can';
alter table public.dw_cartels add column if not exists looks jsonb not null default '[]';
alter table public.dw_rumbles add column if not exists prize text;
alter table public.dw_players add column if not exists tolls float8 not null default 0;
alter table public.dw_players add column if not exists toll_day date not null default current_date;
create table if not exists public.dw_turf(city text primary key, cartel bigint references public.dw_cartels(id) on delete set null, since timestamptz not null default now(), took float8 not null default 0);
insert into public.dw_turf(city) select unnest(array['New York','Los Angeles','Chicago','Tokyo','Osaka','Kyoto','Amsterdam','Rotterdam','The Hague','Cairo','Alexandria','Luxor','Mumbai','Delhi','Kolkata','Caracas','Maracaibo','Valencia']) on conflict do nothing;
create table if not exists public.dw_looks(kind text not null, id text not null, price float8 not null, league int not null, primary key (kind, id));
insert into public.dw_looks(kind, id, price, league) values
  ('crest','dice',0,0),
  ('crest','raven',0,0),
  ('crest','scorpion',0,0),
  ('crest','rose',750000,0),
  ('crest','cobra',3000000,1),
  ('crest','wolf',10000000,1),
  ('crest','bull',50000000,2),
  ('crest','guns',250000000,3),
  ('crest','skull',1500000000,4),
  ('tag','can',0,0),
  ('tag','boombox',0,0),
  ('tag','sneakers',250000,0),
  ('tag','skull_rose',750000,0),
  ('tag','burning_bill',2000000,1),
  ('tag','teddy',6000000,1),
  ('tag','ghost',20000000,2),
  ('tag','robot',60000000,2),
  ('tag','angel',250000000,3)
on conflict (kind, id) do update set price = excluded.price, league = excluded.league;
-- the first emblems were animals, the real ones are engraved gold and steel
delete from public.dw_looks where kind = 'crest' and id in ('pigeon','rat','bulldog','crow','goat','rooster','hyena','shark','boar','gorilla','panther','kraken','dragon','lion');
alter table public.dw_cartels alter column crest set default 'dice';
update public.dw_cartels c set crest = 'dice' where not exists (select 1 from public.dw_looks l where l.kind = 'crest' and l.id = c.crest);
alter table public.dw_turf enable row level security; alter table public.dw_looks enable row level security;
revoke all on public.dw_turf, public.dw_looks from public, anon, authenticated;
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
  ('m2b',560,0,510000),
  ('minigun',1150,0,1000000),
  ('tank',3200,500,5100000),
  ('warjet',9000,1000,20000000),
  ('helmet',0,3,2100),
  ('vest',0,5,3500),
  ('stab_vest',0,7,4800),
  ('tactical_gloves',0,9,6100),
  ('forearm_guards',0,11,7400),
  ('combat_boots',0,14,9400),
  ('bodyarmour',0,17,11400),
  ('kevlar_gloves',0,21,14000),
  ('kevlar',0,28,18600),
  ('ballistic_mask',0,33,30000),
  ('shield',3,48,35600),
  ('tactical_helmet',0,70,46200),
  ('spider_silk_vest',0,105,82000),
  ('ceramic_plate',0,150,96000),
  ('exosuit',18,260,205000),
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
alter table public.dw_members enable row level security; alter table public.dw_asks enable row level security; alter table public.dw_rumbles enable row level security; alter table public.dw_fighters enable row level security; alter table public.dw_blows enable row level security; alter table public.dw_clog enable row level security;
revoke all on public.dw_help, public.dw_helped, public.dw_bounties, public.dw_ops, public.dw_items, public.dw_cartels, public.dw_members, public.dw_asks, public.dw_rumbles, public.dw_fighters, public.dw_blows, public.dw_clog from public, anon, authenticated;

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

-- What a robber has to beat: your armor, and your name. The more influence you have, the more people look out for you.
create or replace function public.dw_guard(p public.dw_players) returns float8 language sql immutable set search_path = public, pg_temp as
$$ select p.defense + greatest(0, p.influence)::float8 ^ 1.5 / 95 $$;

create or replace function public.dw_loot(me public.dw_players, them public.dw_players) returns float8
language sql stable set search_path = public, pg_temp as
$$ select floor(least(0.10 * them.cash, greatest(2000.0 * me.level ^ 2, 75 * least(me.level, them.level + 3, 60)::float8 ^ 3.3)) * case when dw_owes(me.id, them.id) then 2 else 1 end) $$;

create or replace function public.dw_card(me public.dw_players, p public.dw_players) returns jsonb
language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('id', p.id, 'name', p.name, 'title', p.title, 'cartel', coalesce((select c.name from dw_cartels c join dw_members m on m.cartel = c.id where m.player = p.id), ''), 'cid', (select m.cartel from dw_members m where m.player = p.id), 'level', p.level,
    'bounty', (select coalesce(sum(b.amount), 0) from dw_bounties b where b.target = p.id and not b.closed and b.at > now() - interval '72 hours'),
    'power', p.power, 'defense', p.defense, 'guard', round(dw_guard(p)), 'influence', p.influence, 'crew', p.crew, 'bosses', p.bosses,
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

-- They won against us in the last four days and we haven't gone back for it yet
create or replace function public.dw_cowes(mine bigint, them bigint) returns boolean language sql stable set search_path = public, pg_temp as
$$ select exists(select 1 from dw_rumbles x where x.state = 'done' and x.winner = them and mine in (x.a, x.b) and mine <> them and x.end_at > now() - interval '4 days'
  and not exists(select 1 from dw_rumbles y where y.a = mine and y.b = them and y.id > x.id)) $$;
create or replace function public.dw_busy(c bigint) returns boolean language sql stable set search_path = public, pg_temp as
$$ select exists(select 1 from dw_rumbles where state in ('prep', 'fight') and c in (a, b)) $$;
create or replace function public.dw_rest(c bigint) returns float8 language sql stable set search_path = public, pg_temp as
$$ select greatest(0, coalesce((select extract(epoch from max(end_at) + interval '24 hours' - now()) from dw_rumbles where state in ('done', 'off') and c in (a, b)), 0)) $$;

create or replace function public.dw_cblock(me public.dw_players, mine public.dw_cartels, t public.dw_cartels) returns text
language sql stable set search_path = public, pg_temp as $$
  select case
    when mine.id is null then 'none' when mine.id = t.id then 'self'
    when dw_busy(mine.id) then 'busy' when dw_rest(mine.id) > 0 then 'rest' when dw_busy(t.id) then 'tbusy'
    when dw_cowes(mine.id, t.id) then ''                                  -- payback goes through the shield, any league
    when dw_league(t.cash) < dw_league(mine.cash) then 'small'            -- no bullying
    when t.shield_until > now() then 'shield' else '' end $$;

-- What a clear win takes. A narrow one takes half of it.
create or replace function public.dw_cloot(mine public.dw_cartels, t public.dw_cartels) returns float8 language sql stable set search_path = public, pg_temp as
$$ select floor(least(0.2 * t.cash * case when dw_cowes(mine.id, t.id) then 1.25 else 1 end, greatest(1e6, 3 * mine.cash))) $$;

create or replace function public.dw_gcard(me public.dw_players, mine public.dw_cartels, c public.dw_cartels) returns jsonb
language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('id', c.id, 'name', c.name, 'boss', b.name, 'bossId', b.id, 'ego', b.ego, 'money', c.cash, 'league', dw_league(c.cash), 'glory', c.glory, 'wins', c.wins, 'losses', c.losses,
    'crest', c.crest, 'tag', c.tag, 'cities', (select coalesce(jsonb_agg(city order by since), '[]') from dw_turf where cartel = c.id),
    'atk', round(f.atk), 'def', round(f.def), 'n', (select count(*) from dw_members where cartel = c.id), 'cap', dw_cap(c), 'open', c.open,
    'asked', exists(select 1 from dw_asks where cartel = c.id and player = me.id), 'mine', c.id = mine.id,
    'block', dw_cblock(me, mine, c), 'owes', coalesce(dw_cowes(mine.id, c.id), false), 'loot', case when mine.id is null then 0 else dw_cloot(mine, c) end)
  from dw_players b, dw_force(c) f where b.id = c.boss $$;

-- Sign-up is over: even sides. The strongest who didn't sign up fill the empty places and defend while they sleep.
create or replace function public.dw_lineup(r bigint) returns void language plpgsql set search_path = public, pg_temp as $$
declare w dw_rumbles; n int; g dw_cartels; aa float8; dd float8;
begin
  select * into w from dw_rumbles where id = r;
  delete from dw_fighters f where f.rumble = r and not exists(select 1 from dw_members m where m.player = f.player and m.cartel = f.cartel);
  n := greatest(1, least(15, (select max(k) from (select count(*) k from dw_fighters where rumble = r group by cartel) z), (select count(*) from dw_members where cartel = w.a), (select count(*) from dw_members where cartel = w.b)));
  for g in select * from dw_cartels where id in (w.a, w.b) loop
    delete from dw_fighters where rumble = r and cartel = g.id and player not in
      (select f.player from dw_fighters f join dw_players p on p.id = f.player where f.rumble = r and f.cartel = g.id order by p.power desc limit n);
    insert into dw_fighters(rumble, player, cartel, auto)
      select r, m.player, g.id, true from dw_members m join dw_players p on p.id = m.player where m.cartel = g.id and not exists(select 1 from dw_fighters f where f.rumble = r and f.player = m.player)
      order by p.power desc limit greatest(0, n - (select count(*) from dw_fighters where rumble = r and cartel = g.id));
    select coalesce(sum(i.atk * k.value::float8), 0), coalesce(sum(i.def * k.value::float8), 0) into aa, dd from jsonb_each_text(g.stock) k join dw_items i on i.id = k.key;
    -- everybody carries an equal share of the arsenal. The war room sharpens the attack, the walls help to hold
    update dw_fighters f set atk = (p.power + aa / n) * (1 + 0.1 * g.war), hold = (1.1 * (p.power + aa / n) + p.defense + dd / n) * (1 + 0.1 * g.walls) from dw_players p where p.id = f.player and f.rumble = r and f.cartel = g.id;
    -- worth 10 points for the weakest up to 30 for the strongest
    update dw_fighters f set val = z.v from (select player, case when n = 1 then 20 else 10 + round(20.0 * (row_number() over (order by hold, player) - 1) / (n - 1)) end v from dw_fighters where rumble = r and cartel = g.id) z where f.rumble = r and f.player = z.player;
  end loop;
  update dw_rumbles set state = 'fight' where id = r;
end $$;

create or replace function public.dw_finish(r bigint) returns void language plpgsql set search_path = public, pg_temp as $$
declare w dw_rumbles; win dw_cartels; los dw_cartels; ws int; ls int; mx float8; v float8 := 0; gl int; ex float8; tot float8; pa float8; pb float8;
begin
  select * into w from dw_rumbles where id = r;
  pa := w.sa; pb := w.sb;
  if w.sa = w.sb and w.sa > 0 then -- same points: fewer attacks wins, then whoever got there first
    select pa - count(*) filter (where f.cartel = w.a) * 0.001 - coalesce(extract(epoch from max(z.at) filter (where f.cartel = w.a and z.won) - w.at), 0) * 1e-10,
      pb - count(*) filter (where f.cartel = w.b) * 0.001 - coalesce(extract(epoch from max(z.at) filter (where f.cartel = w.b and z.won) - w.at), 0) * 1e-10 into pa, pb
      from dw_blows z join dw_fighters f on f.rumble = z.rumble and f.player = z.who where z.rumble = r;
  end if;
  if pa = pb then
    update dw_rumbles set state = 'done', end_at = least(end_at, now()) where id = r;
    insert into dw_clog(cartel, txt) select g.id, 'The war with ' || o.name || ' ended even, ' || w.sa || ' each' from dw_cartels g join dw_cartels o on o.id in (w.a, w.b) and o.id <> g.id where g.id in (w.a, w.b);
    update dw_cartels set shield_until = now() + interval '24 hours' where id in (w.a, w.b);
    return;
  end if;
  select * into win from dw_cartels where id = case when pa > pb then w.a else w.b end for update;
  select * into los from dw_cartels where id = case when pa > pb then w.b else w.a end for update;
  ws := greatest(w.sa, w.sb); ls := least(w.sa, w.sb); mx := greatest(1, (select sum(val) from dw_fighters where rumble = r and cartel = los.id));
  -- 10% of their vault for a narrow win up to 20% for a walkover, a quarter more for payback
  v := floor(least(los.cash * (0.1 + 0.1 * least(1, (ws - ls) / mx)) * case when w.payback and win.id = w.a then 1.25 else 1 end, greatest(1e6, 3 * win.cash)));
  ex := 1 / (1 + 10 ^ ((los.glory - win.glory) / 400.0)); gl := greatest(2, round(40 * (1 - ex) * case when w.accepted then 1.5 else 1 end));
  tot := (select sum(pts) from dw_fighters where rumble = r and cartel = win.id);
  update dw_fighters set cut = floor(v * 0.3 * pts / tot) where rumble = r and cartel = win.id and tot > 0;
  update dw_cartels set cash = cash - v, glory = greatest(0, glory - gl), losses = losses + 1, shield_until = now() + interval '48 hours' where id = los.id;
  update dw_cartels set cash = cash + v - (select coalesce(sum(cut), 0) from dw_fighters where rumble = r and cartel = win.id), glory = glory + gl, wins = wins + 1, shield_until = now() + interval '24 hours' where id = win.id;
  insert into dw_gifts(giver, taker, kind, x) select win.boss, player, 'spoils', cut::bigint::text from dw_fighters where rumble = r and cartel = win.id and cut >= 1;
  insert into dw_clog(cartel, txt) values (win.id, 'We beat ' || los.name || ' ' || ws || ' to ' || ls || case when ws = ls then ', with fewer attacks,' else '' end || ' and took ' || dw_short(v)), (los.id, win.name || ' beat us ' || ws || ' to ' || ls || ' and took ' || dw_short(v));
  if w.prize is not null and win.id = w.a then
    update dw_turf set cartel = win.id, since = now(), took = 0 where city = w.prize and cartel = los.id;
    if found then insert into dw_clog(cartel, txt) values (win.id, w.prize || ' is ours now'), (los.id, 'We lost ' || w.prize); end if;
  end if;
  update dw_rumbles set state = 'done', winner = win.id, loot = v, glory = gl, end_at = least(end_at, now()) where id = r;
end $$;

-- Moves a war along when its time has come. Runs whenever somebody from either side checks in.
create or replace function public.dw_advance(c bigint) returns void language plpgsql set search_path = public, pg_temp as $$
declare w dw_rumbles;
begin
  for w in select * from dw_rumbles where c in (a, b) and state in ('prep', 'fight') loop
    if w.state = 'prep' and now() >= w.fight_at then perform dw_lineup(w.id); w.state := 'fight'; end if;
    if w.state = 'fight' and (now() >= w.end_at or not exists(select 1 from dw_fighters f where f.rumble = w.id and f.left_ > 0
      and exists(select 1 from dw_members m where m.player = f.player and m.cartel = f.cartel) and exists(select 1 from dw_fighters e where e.rumble = w.id and e.cartel <> f.cartel and not e.down))) then perform dw_finish(w.id); end if;
  end loop;
end $$;

-- The war as one side sees it: the one that's on, or the last one for a day after it ended
create or replace function public.dw_front(me public.dw_players, c public.dw_cartels) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('id', w.id, 'state', w.state, 'att', w.a = c.id, 'accepted', w.accepted, 'payback', w.payback,
    'prize', w.prize, 'them', jsonb_build_object('id', t.id, 'name', t.name, 'crest', t.crest, 'league', dw_league(t.cash), 'ego', b.ego, 'boss', b.name, 'money', t.cash),
    'fight_in', greatest(0, round(extract(epoch from w.fight_at - now()))), 'end_in', greatest(0, round(extract(epoch from w.end_at - now()))),
    'tribute', floor(case when w.b = c.id then c.cash else t.cash end * 0.05),
    'us', case when w.a = c.id then w.sa else w.sb end, 'they', case when w.a = c.id then w.sb else w.sa end,
    'used', (select count(*) from dw_blows z join dw_fighters f on f.rumble = z.rumble and f.player = z.who where z.rumble = w.id and f.cartel = c.id), 'theyused', (select count(*) from dw_blows z join dw_fighters f on f.rumble = z.rumble and f.player = z.who where z.rumble = w.id and f.cartel = t.id),
    'won', case when w.winner is null then null else w.winner = c.id end, 'loot', w.loot, 'glory', w.glory,
    'theirs', (select count(*) from dw_fighters f where f.rumble = w.id and f.cartel = t.id),
    'line', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'ego', p.ego, 'level', p.level, 'us', f.cartel = c.id, 'auto', f.auto, 'atk', round(f.atk), 'hold', round(f.hold * 0.88 ^ f.weak), 'val', f.val, 'weak', f.weak, 'down', f.down, 'pts', f.pts, 'left', f.left_, 'cut', f.cut) order by f.val desc, p.power desc), '[]')
      from dw_fighters f join dw_players p on p.id = f.player where f.rumble = w.id and (w.state <> 'prep' or f.cartel = c.id)),
    'blows', (select coalesce(jsonb_agg(jsonb_build_object('who', x.n, 'target', x.t, 'won', x.won, 'us', x.cartel = c.id, 'pts', x.pts, 'ago', round(extract(epoch from now() - x.at))) order by x.id desc), '[]')
      from (select z.*, p.name n, q.name t, f.cartel from dw_blows z join dw_players p on p.id = z.who join dw_players q on q.id = z.target join dw_fighters f on f.rumble = z.rumble and f.player = z.who where z.rumble = w.id order by z.id desc limit 25) x))
  from dw_rumbles w join dw_cartels t on t.id = case when w.a = c.id then w.b else w.a end join dw_players b on b.id = t.boss
  where c.id in (w.a, w.b) and (w.state in ('prep', 'fight') or w.end_at > now() - interval '24 hours') order by w.id desc limit 1 $$;

create or replace function public.dw_people(me public.dw_players, c bigint) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(dw_card(me, p) || jsonb_build_object('given', m.given, 'boss', p.id = g.boss, 'hand', p.id is not distinct from g.hand) order by p.id = g.boss desc, m.given desc), '[]')
  from dw_members m join dw_players p on p.id = m.player join dw_cartels g on g.id = m.cartel where m.cartel = c $$;

-- My own cartel, from the inside
create or replace function public.dw_home(me public.dw_players) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select dw_gcard(me, c, c) || jsonb_build_object('isBoss', c.boss = me.id, 'given', m.given, 'daily', 20000.0 * least(me.level, 60) ^ 2 - case when m.day = current_date then m.today else 0 end,
    'stock', c.stock, 'walls', c.walls, 'war', c.war, 'rooms', c.rooms, 'people', dw_people(me, c.id), 'shield', greatest(0, round(extract(epoch from c.shield_until - now()))),
    'payday', c.paid_at < now() - interval '20 hours', 'looks', c.looks, 'turfcap', 1 + dw_league(c.cash), 'claim', 250000 * 3 ^ (select count(*) from dw_turf where cartel = c.id), 'took', (select coalesce(sum(took), 0) from dw_turf where cartel = c.id), 'isHand', c.hand is not distinct from me.id, 'rest', round(dw_rest(c.id)), 'front', dw_front(me, c),
    'rank', 1 + (select count(*) from dw_cartels o where (dw_league(o.cash), o.glory) > (dw_league(c.cash), c.glory)),
    'asks', case when c.boss = me.id then (select coalesce(jsonb_agg(dw_card(me, p)), '[]') from dw_asks a join dw_players p on p.id = a.player where a.cartel = c.id) else '[]' end,
    'log', (select coalesce(jsonb_agg(jsonb_build_object('t', l.txt, 'ago', round(extract(epoch from now() - l.at))) order by l.id desc), '[]') from (select * from dw_clog where cartel = c.id order by id desc limit 15) l))
  from dw_members m join dw_cartels c on c.id = m.cartel where m.player = me.id $$;

-- The map everybody sees, and who else is around
create or replace function public.dw_map() returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_object_agg(t.city, case when c.id is null then null else jsonb_build_object('id', c.id, 'name', c.name, 'ego', (select p.ego from dw_players p where p.id = c.boss), 'crest', c.crest, 'tag', c.tag, 'league', dw_league(c.cash), 'since', round(extract(epoch from now() - t.since)), 'took', t.took) end)
  from dw_turf t left join dw_cartels c on c.id = t.cartel $$;
create or replace function public.dw_crowd() returns jsonb language sql stable set search_path = public, pg_temp as
$$ select jsonb_build_object('now', count(*) filter (where seen > now() - interval '5 minutes'), 'today', count(*) filter (where seen > now() - interval '24 hours')) from dw_players $$;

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
  delete from dw_fighters f using dw_rumbles w where w.id = f.rumble and w.state = 'prep' and f.player = p and f.cartel = c.id;
  update dw_cartels set hand = null where id = c.id and hand = p;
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
  if exists(select 1 from dw_rumbles w join dw_members m on m.cartel in (w.a, w.b) where m.player = me.id and w.state in ('prep', 'fight') and now() >= case w.state when 'prep' then w.fight_at else w.end_at end)
    and pg_try_advisory_xact_lock(727275) then perform dw_advance((select cartel from dw_members where player = me.id)); end if;
  return jsonb_build_object('turf', dw_map(), 'crowd', dw_crowd(), 'social', dw_social(me), 'cartel', dw_home(me), 'cartels', case when p_list then dw_board(me) end,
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
  hit := random() < me.power ^ 3 / (me.power ^ 3 + dw_guard(them) ^ 3);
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

-- CARTELS from the phone. what: found, join, leave, give, look, in, out, blow, war, accept, tribute, claim, toll, crest, tag, spend, payday, yes, no, kick, door, pass, hand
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
  if c.id is not null then perform dw_advance(c.id); select * into c from dw_cartels where id = c.id; end if;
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

  elsif p_what = 'toll' then -- 3% of what an outsider sells in somebody's city
    if not exists(select 1 from dw_ops where player = me.id and code = p_code) then
      q := 1500.0 * least(me.level, 60) ^ 2 - case when me.toll_day = current_date then me.tolls else 0 end;
      select coalesce(sum(greatest(0, z.value::text::float8)), 0) into v from jsonb_each(p_x) z join dw_turf u on u.city = z.key and u.cartel is not null and u.cartel is distinct from c.id where jsonb_typeof(z.value) = 'number';
      if v > 0 and q > 0 and dw_once(me.id, p_code) then
        ex := least(1, q / v);
        update dw_cartels g set cash = g.cash + y.s from (select u.cartel, sum(floor(greatest(0, z.value::text::float8) * ex)) s from jsonb_each(p_x) z join dw_turf u on u.city = z.key where u.cartel is distinct from c.id and jsonb_typeof(z.value) = 'number' group by u.cartel) y where g.id = y.cartel;
        update dw_turf u set took = u.took + floor(greatest(0, z.value::text::float8) * ex) from jsonb_each(p_x) z where u.city = z.key and u.cartel is not null and u.cartel is distinct from c.id and jsonb_typeof(z.value) = 'number';
        update dw_players set tolls = case when toll_day = current_date then tolls else 0 end + v * ex, toll_day = current_date where id = me.id;
      end if;
    end if;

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

  elsif p_what in ('in', 'out') then
    select id into n from dw_rumbles where c.id in (a, b) and state = 'prep' limit 1;
    if n is null then why := 'wlate'; elsif p_what = 'in' then insert into dw_fighters(rumble, player, cartel) values (n, me.id, c.id) on conflict do nothing;
    else delete from dw_fighters where rumble = n and player = me.id; end if;

  elsif p_what = 'blow' and not exists(select 1 from dw_ops where player = me.id and code = p_code) then
    select w.id into n from dw_rumbles w where c.id in (w.a, w.b) and w.state = 'fight' and now() < w.end_at limit 1;
    select * into fa from dw_fighters f where f.rumble = n and f.player = me.id and f.cartel = c.id;
    select * into fd from dw_fighters f where f.rumble = n and f.player = them.id and f.cartel <> c.id;
    if n is null then why := 'wover'; elsif fa.player is null then why := 'wnotin'; elsif fa.left_ < 1 then why := 'wspent'; elsif fd.player is null then why := 'cgone'; elsif fd.down then why := 'wdown';
    elsif dw_once(me.id, p_code) then
      ex := fd.hold * 0.88 ^ fd.weak; q := least(0.95, greatest(0.05, fa.atk ^ 2 / (fa.atk ^ 2 + ex ^ 2))); win := random() < q;
      gl := case when win then fd.val else 0 end;
      -- a miss still softens him up, and pays 3 points in the split
      update dw_fighters set left_ = left_ - 1, pts = pts + case when win then fd.val else 3 end where rumble = n and player = me.id;
      update dw_fighters set down = win, weak = weak + (not win)::int where rumble = n and player = them.id;
      update dw_rumbles set sa = sa + case when a = c.id then gl else 0 end, sb = sb + case when b = c.id then gl else 0 end where id = n;
      insert into dw_blows(rumble, who, target, won, pts) values (n, me.id, them.id, win, gl);
      extra := jsonb_build_object('blow', jsonb_build_object('won', win, 'pts', gl, 'name', them.name, 'ego', them.ego, 'atk', round(fa.atk), 'hold', round(ex), 'after', round(ex * 0.88)));
      perform dw_advance(c.id);
    end if;

  -- the boss or his Right Hand
  elsif p_what in ('war', 'accept', 'tribute', 'claim') and me.id <> c.boss and me.id is distinct from c.hand then why := 'chand';
  elsif p_what = 'war' then
    if t.id is null then why := 'cgone'; else why := dw_cblock(me, c, t); if why <> '' then why := 'w' || why; end if; end if;
    if why = '' then
      insert into dw_rumbles(a, b, payback, prize) values (c.id, t.id, dw_cowes(c.id, t.id), (select city from dw_turf where cartel = t.id order by city = coalesce(p_x->>'prize', '') desc, since limit 1)) returning id into n;
      insert into dw_fighters(rumble, player, cartel) values (n, me.id, c.id);
      update dw_cartels set shield_until = now() where id = c.id;
      insert into dw_clog(cartel, txt) values (c.id, me.name || ' declared war on ' || t.name), (t.id, c.name || ' declared war on us');
    end if;
  elsif p_what = 'claim' and not exists(select 1 from dw_ops where player = me.id and code = p_code) then
    q := 250000 * 3 ^ (select count(*) from dw_turf where cartel = c.id);
    if not exists(select 1 from dw_turf where city = p_target) then why := 'cgone';
    elsif exists(select 1 from dw_turf u where u.city = p_target and u.cartel is not null and exists(select 1 from dw_members y join dw_players p on p.id = y.player where y.cartel = u.cartel and p.seen > now() - interval '14 days')) then why := 'tmine';
    elsif (select count(*) from dw_turf where cartel = c.id) > dw_league(c.cash) then why := 'tfull';
    elsif exists(select 1 from dw_rumbles where c.id in (a, b) and state = 'fight') then why := 'cwar';
    elsif c.cash < q then why := 'cpoor';
    elsif dw_once(me.id, p_code) then
      update dw_cartels set cash = cash - q where id = c.id; update dw_turf set cartel = c.id, since = now(), took = 0 where city = p_target;
      insert into dw_clog(cartel, txt) values (c.id, me.name || ' took ' || p_target || ' for ' || dw_short(q));
    end if;
  elsif p_what in ('accept', 'tribute') then
    select w.id, w.a into n, gl from dw_rumbles w where w.b = c.id and w.state = 'prep' limit 1;
    if n is null then why := 'wlate';
    elsif p_what = 'accept' then update dw_rumbles set accepted = true where id = n; insert into dw_fighters(rumble, player, cartel) values (n, me.id, c.id) on conflict do nothing;
      insert into dw_clog(cartel, txt) values (c.id, me.name || ' accepted the war'), (gl, c.name || ' accepted. Half as much glory on top');
    else
      v := floor(c.cash * 0.05);
      update dw_cartels set cash = cash - v, shield_until = now() + interval '24 hours' where id = c.id; update dw_cartels set cash = cash + v where id = gl;
      update dw_rumbles set state = 'off', loot = v, end_at = now() where id = n;
      insert into dw_clog(cartel, txt) values (c.id, me.name || ' paid ' || dw_short(v) || ' to call off the war'), (gl, c.name || ' paid ' || dw_short(v) || ' to be left alone');
    end if;

  -- from here on only the boss
  elsif c.boss <> me.id then why := 'cboss';
  elsif p_what in ('spend', 'payday') and exists(select 1 from dw_rumbles where c.id in (a, b) and (state = 'fight' or state = 'prep' and p_what = 'payday')) then why := 'cwar'; -- no emptying the vault in the middle of a war
  elsif p_what = 'hand' then update dw_cartels set hand = case when hand is not distinct from them.id then null else them.id end where id = c.id and exists(select 1 from dw_members where player = them.id and cartel = c.id);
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
      perform dw_out(them.id); insert into dw_clog(cartel, txt) values (c.id, them.name || ' was shown the door'); end if;
  elsif p_what = 'pass' then
    if exists(select 1 from dw_members where player = them.id and cartel = c.id) then update dw_cartels set boss = them.id, hand = null where id = c.id; insert into dw_clog(cartel, txt) values (c.id, them.name || ' is the new boss'); end if;
  elsif p_what in ('spend', 'payday') and exists(select 1 from dw_ops where player = me.id and code = p_code) then why := '';
  elsif p_what in ('crest', 'tag') then -- buy it once, wear it whenever
    select price, league into q, n from dw_looks where kind = p_what and id = p_target;
    if q is null then why := 'cgone';
    elsif q = 0 or c.looks ? (p_what || ':' || p_target) then null;
    elsif dw_league(c.cash) < n then why := 'cleague'; elsif c.cash < q then why := 'cpoor';
    elsif exists(select 1 from dw_rumbles where c.id in (a, b) and state = 'fight') then why := 'cwar';
    else update dw_cartels set cash = cash - q, looks = looks || jsonb_build_array(p_what || ':' || p_target) where id = c.id; end if;
    if why = '' then
      if p_what = 'crest' then update dw_cartels set crest = p_target where id = c.id; else update dw_cartels set tag = p_target where id = c.id; end if;
    end if;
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
  return jsonb_build_object('why', why, 'turf', dw_map(), 'cartel', dw_home(me), 'cartels', dw_board(me), 'social', dw_social(me)) || extra;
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
  public.dw_save(uuid, text, jsonb, bigint[]), public.dw_once(uuid, text), public.dw_league(float8), public.dw_cap(public.dw_cartels), public.dw_force(public.dw_cartels), public.dw_cowes(bigint, bigint), public.dw_busy(bigint), public.dw_rest(bigint), public.dw_lineup(bigint), public.dw_finish(bigint), public.dw_advance(bigint), public.dw_front(public.dw_players, public.dw_cartels),
  public.dw_cblock(public.dw_players, public.dw_cartels, public.dw_cartels), public.dw_cloot(public.dw_cartels, public.dw_cartels), public.dw_gcard(public.dw_players, public.dw_cartels, public.dw_cartels),
  public.dw_people(public.dw_players, bigint), public.dw_home(public.dw_players), public.dw_guard(public.dw_players), public.dw_board(public.dw_players), public.dw_map(), public.dw_crowd(), public.dw_short(float8), public.dw_out(uuid) from public, anon, authenticated;
revoke all on function public.dw_sync(uuid, text, jsonb, bigint[], boolean, text, text), public.dw_attack(uuid, text, jsonb, bigint[], uuid), public.dw_restore(text, text), public.dw_look(uuid), public.dw_crew(uuid, text, text, uuid, text), public.dw_gang(uuid, text, text, text, jsonb, text) from public;
grant execute on function public.dw_sync(uuid, text, jsonb, bigint[], boolean, text, text), public.dw_attack(uuid, text, jsonb, bigint[], uuid), public.dw_restore(text, text), public.dw_look(uuid), public.dw_crew(uuid, text, text, uuid, text), public.dw_gang(uuid, text, text, text, jsonb, text) to anon, authenticated;
notify pgrst, 'reload schema';
select 'Dope Wars is ready, version 40' as result;
