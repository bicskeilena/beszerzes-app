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

-- Sorszintű biztonság: mindenki csak a saját tételeit látja és módosítja
alter table public.items enable row level security;

create policy "saját tételek olvasása" on public.items
  for select using (auth.uid() = user_id);
create policy "saját tétel felvétele" on public.items
  for insert with check (auth.uid() = user_id);
create policy "saját tétel módosítása" on public.items
  for update using (auth.uid() = user_id);
create policy "saját tétel törlése" on public.items
  for delete using (auth.uid() = user_id);

-- Az újabb Supabase-projekteknél a belépett felhasználóknak külön jogot kell adni
grant select, insert, update, delete on public.items to authenticated;

-- Felelős személy (szabad szöveg), nem kötelező
alter table public.items add column if not exists responsible text;
