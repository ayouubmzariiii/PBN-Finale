import React, { createContext, useContext, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type TemplateStyle = 'neon' | 'minimal' | 'magazine';

interface BlogContextType {
  template: TemplateStyle;
  loading: boolean;
  domain: string;
}

const BlogContext = createContext<BlogContextType | undefined>(undefined);

export const BlogProvider = ({ children }: { children: React.ReactNode }) => {
  const { domain } = useParams<{ domain: string }>();
  const [template, setTemplate] = useState<TemplateStyle>('neon');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTemplate = async () => {
      if (!domain) return;
      
      // Default to neon if anything fails
      let style: TemplateStyle = 'neon';

      try {
        // In a real app, we fetch from DB
        const { data } = await supabase
          .from('blog_instances')
          .select('template_style')
          .eq('domain', domain)
          .single();

        if (data?.template_style) {
          style = data.template_style as TemplateStyle;
        } else {
            // For demo/dev, we can randomize or deterministic hash if DB is empty
            // But better to just stick to 'neon' or check query param for testing
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('style')) {
                style = urlParams.get('style') as TemplateStyle;
            }
        }
      } catch (e) {
        console.error("Error fetching template", e);
      } finally {
        setTemplate(style);
        setLoading(false);
      }
    };

    fetchTemplate();
  }, [domain]);

  return (
    <BlogContext.Provider value={{ template, loading, domain: domain || '' }}>
      {children}
    </BlogContext.Provider>
  );
};

export const useBlogContext = () => {
  const context = useContext(BlogContext);
  if (context === undefined) {
    throw new Error('useBlogContext must be used within a BlogProvider');
  }
  return context;
};
