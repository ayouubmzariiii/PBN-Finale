begin;
drop policy if exists "allow public delete campaigns" on public.campaigns;
create policy "allow public delete campaigns" on public.campaigns for delete using (true);

drop policy if exists "allow public delete blog_instances" on public.blog_instances;
create policy "allow public delete blog_instances" on public.blog_instances for delete using (true);

drop policy if exists "allow public delete articles" on public.articles;
create policy "allow public delete articles" on public.articles for delete using (true);
commit;
