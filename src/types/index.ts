export interface User {
  id: string;
  email: string;
  role: 'client' | 'admin';
  created_at: string;
}

export interface Campaign {
  id: string;
  user_id: string;
  client_website: string;
  niche: string;
  keywords: string[];
  backlink_strategy: string;
  design_preference: Record<string, any>;
  status: 'draft' | 'active' | 'paused' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface BlogInstance {
  id: string;
  campaign_id: string;
  domain: string;
  configuration: Record<string, any>;
  template_style: string;
  deployed_at: string;
  is_active: boolean;
}

export interface Article {
  id: string;
  blog_id: string;
  title: string;
  slug: string;
  content_structure: Record<string, any>;
  is_static: boolean;
  created_at: string;
  published_at?: string;
}
