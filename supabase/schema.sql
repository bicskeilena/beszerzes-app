-- Futtasd a Supabase SQL Editorban (Dashboard → SQL Editor → New query)

create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) > 0),
  quantity integer not null default 1 check (quantity > 0),
  status text not null default 'rendelni kell'
    check (status in ('rendelni kell', 'megrendelve', 'megérkezett')),
  created_at timestamptz not null default now()
);

-- Sorszintű biztonság (RLS): közös lista, csak belépett felhasználóknak
alter table public.items enable row level security;

create policy "közös lista olvasása" on public.items
  for select to authenticated using (true);
create policy "tétel felvétele" on public.items
  for insert to authenticated with check (auth.uid() = user_id);
create policy "tétel módosítása" on public.items
  for update to authenticated using (true) with check (true);
create policy "tétel törlése" on public.items
  for delete to authenticated using (true);

-- Az újabb Supabase-projekteknél a belépett felhasználóknak külön jogot kell adni
grant select, insert, update, delete on public.items to authenticated;

-- Felelős személy (szabad szöveg), nem kötelező
alter table public.items add column if not exists responsible text;
