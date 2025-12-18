-- Allow anon access to campaigns
CREATE POLICY "Allow anon insert campaigns" ON public.campaigns FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon select campaigns" ON public.campaigns FOR SELECT USING (true);
CREATE POLICY "Allow anon update campaigns" ON public.campaigns FOR UPDATE USING (true);

-- Allow anon access to blog_instances
CREATE POLICY "Allow anon insert blog_instances" ON public.blog_instances FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon select blog_instances" ON public.blog_instances FOR SELECT USING (true);

-- Allow anon access to articles
CREATE POLICY "Allow anon select articles" ON public.articles FOR SELECT USING (true);

-- Grant permissions to anon role
GRANT ALL ON public.campaigns TO anon;
GRANT ALL ON public.blog_instances TO anon;
GRANT ALL ON public.articles TO anon;
