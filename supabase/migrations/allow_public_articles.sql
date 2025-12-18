begin;
drop policy if exists "allow public insert articles" on public.articles;
create policy "allow public insert articles" on public.articles for insert with check (true);

drop policy if exists "allow public select articles" on public.articles;
create policy "allow public select articles" on public.articles for select using (true);
commit;
