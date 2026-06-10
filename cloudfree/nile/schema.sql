create table if not exists rooms (
  id bigserial primary key,
  room_code text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists members (
  id bigserial primary key,
  room_id bigint not null references rooms(id) on delete cascade,
  member_name text not null,
  member_token text unique not null,
  created_at timestamptz not null default now(),
  unique (room_id, member_name)
);

create table if not exists draws (
  id bigserial primary key,
  room_id bigint not null references rooms(id) on delete cascade,
  member_id bigint not null references members(id) on delete cascade,
  meal_type text not null,
  dish_name text not null,
  draw_date text not null,
  draw_time text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_draws_room_created_at on draws(room_id, created_at desc);

create table if not exists recipes (
  id text primary key,
  room_id bigint not null references rooms(id) on delete cascade default 1,
  name text not null,
  meal_type text not null,
  note text not null default '',
  steps jsonb not null default '[]'::jsonb,
  detail_steps jsonb not null default '[]'::jsonb,
  created_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_recipes_room_created_at on recipes(room_id, created_at desc);

create table if not exists notification_subscribers (
  member_token text primary key,
  enabled boolean not null default true,
  quota_remaining integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists app_settings (
  setting_key text primary key,
  setting_value text not null default '',
  updated_at timestamptz not null default now()
);
