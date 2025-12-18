-- Create users table (extending auth.users)
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'client' CHECK (role IN ('client', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Campaigns Table
CREATE TABLE public.campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    client_website VARCHAR(500) NOT NULL,
    niche VARCHAR(100) NOT NULL,
    keywords JSONB NOT NULL,
    backlink_strategy VARCHAR(50) DEFAULT 'standard',
    design_preference JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_campaigns_user_id ON public.campaigns(user_id);
CREATE INDEX idx_campaigns_status ON public.campaigns(status);
CREATE INDEX idx_campaigns_created_at ON public.campaigns(created_at DESC);

-- Blog Instances Table
CREATE TABLE public.blog_instances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
    domain VARCHAR(255) UNIQUE NOT NULL,
    configuration JSONB NOT NULL,
    template_style VARCHAR(50) DEFAULT 'racing_neon',
    deployed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

CREATE INDEX idx_blog_instances_campaign_id ON public.blog_instances(campaign_id);
CREATE INDEX idx_blog_instances_domain ON public.blog_instances(domain);

-- Articles Table
CREATE TABLE public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blog_id UUID REFERENCES public.blog_instances(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    content_structure JSONB NOT NULL,
    is_static BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    published_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_articles_blog_id ON public.articles(blog_id);
CREATE INDEX idx_articles_slug ON public.articles(slug);
CREATE INDEX idx_articles_created_at ON public.articles(created_at DESC);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- Policies for User Roles
CREATE POLICY "Users can view own role" ON public.user_roles
    FOR SELECT USING (auth.uid() = id);

-- Policies for Campaigns
CREATE POLICY "Users can view own campaigns" ON public.campaigns
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create campaigns" ON public.campaigns
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own campaigns" ON public.campaigns
    FOR UPDATE USING (auth.uid() = user_id);

-- Policies for Blog Instances
CREATE POLICY "Users can view own blog instances" ON public.blog_instances
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.campaigns
            WHERE campaigns.id = blog_instances.campaign_id
            AND campaigns.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create blog instances for own campaigns" ON public.blog_instances
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.campaigns
            WHERE campaigns.id = campaign_id
            AND campaigns.user_id = auth.uid()
        )
    );

-- Policies for Articles
CREATE POLICY "Users can view own articles" ON public.articles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.blog_instances
            JOIN public.campaigns ON campaigns.id = blog_instances.campaign_id
            WHERE blog_instances.id = articles.blog_id
            AND campaigns.user_id = auth.uid()
        )
    );

-- Grant permissions
GRANT SELECT ON public.user_roles TO anon, authenticated;
GRANT ALL ON public.campaigns TO authenticated;
GRANT ALL ON public.blog_instances TO authenticated;
GRANT ALL ON public.articles TO authenticated;

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_roles (id, role)
  VALUES (new.id, 'client');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user creation
-- Check if trigger exists first to avoid error on re-run (though this is initial schema)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
