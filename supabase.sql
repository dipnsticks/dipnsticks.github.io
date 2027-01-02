create table public.reviews (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 2 and 40),
  rating int not null check (rating between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 5 and 500),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select (id, name, rating, comment, created_at, hidden) on public.reviews to anon;
grant insert (name, rating, comment) on public.reviews to anon;
create policy "read visible" on public.reviews for select to anon using (not hidden);
create policy "add review" on public.reviews for insert to anon with check (not hidden);
