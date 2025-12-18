import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Globe, 
  Loader2, 
  Settings, 
  Play, 
  CheckCircle, 
  AlertCircle,
  ExternalLink,
  Layers,
  ArrowRight,
  Edit
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Campaign {
  id: string;
  client_website: string;
  niche: string;
  keywords: string[];
  status: string;
  created_at: string;
  design_preference?: {
    layers: number;
    layerCounts?: number[];
    articlesPerSite?: number;
    backlinkType?: string;
    dripFeedDays?: number;
    generatedNetwork?: any[];
  };
}

interface BlogInstance {
  id: string;
  domain: string;
  status: string;
  deployed_at: string;
  template_style?: string;
  configuration?: {
    title: string;
    theme: string;
    layer?: number;
    target_url?: string;
    articles?: number;
    ai_identity?: {
      name: string;
      tagline: string;
      author_name: string;
      contact_email: string;
    }
  };
}

export const NetworkDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [blogs, setBlogs] = useState<BlogInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [editNode, setEditNode] = useState<any>(null);
  const [generationProgress, setGenerationProgress] = useState<{current: number, total: number, status: string} | null>(null);

  useEffect(() => {
    fetchCampaignData();
  }, [id]);

  const fetchCampaignData = async () => {
    try {
      if (!id) return;

      // Fetch campaign details
      const { data: campaignData, error: campaignError } = await supabase
        .from('campaigns')
        .select('*')
        .eq('id', id)
        .single();

      if (campaignError) throw campaignError;
      setCampaign(campaignData);

      // Check if we have pre-generated network data from AI
      const generatedNetwork = campaignData.design_preference?.generatedNetwork;
      
      // If we have AI generated data but no blog instances yet, we should use that data to create the blogs
      // But for now, let's see if we have actual blog instances in DB
      const { data: blogsData, error: blogsError } = await supabase
        .from('blog_instances')
        .select('*')
        .eq('campaign_id', id);

      if (blogsError) throw blogsError;

      // If we have AI data but no DB rows, we want to SHOW the preview of what will be created
      if ((!blogsData || blogsData.length === 0) && generatedNetwork) {
         console.log("Using AI blueprint for preview...", generatedNetwork);
         // Transform AI blueprint into temporary BlogInstance objects for display
         const previewBlogs: BlogInstance[] = [];
         generatedNetwork.forEach((layerData: any) => {
           layerData.nodes.forEach((node: any) => {
             previewBlogs.push({
               id: node.id,
               domain: node.domain,
               status: 'preview', // Mark as preview
               deployed_at: new Date().toISOString(),
               template_style: 'neon',
               configuration: {
                 title: node.name,
                 theme: 'neon',
                 layer: layerData.layer,
                 target_url: layerData.layer === 1 ? campaignData.client_website : 'Previous Layer Node',
                 articles: campaignData.design_preference?.articlesPerSite || 3,
                 ai_identity: {
                   name: node.name,
                   tagline: node.tagline,
                   author_name: node.author_name,
                   contact_email: node.contact_email
                 }
               }
             });
           });
         });
         setBlogs(previewBlogs);
      } else {
         setBlogs(blogsData || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWebsites = async () => {
    if (!campaign) return;
    setGenerating(true);
    setGenerationProgress({ current: 0, total: 100, status: 'Initializing...' });

    try {
      // 1. CREATE BLOG INSTANCES
      let createdBlogs: any[] = [];
      const generatedNetwork = campaign.design_preference?.generatedNetwork;
      
      if (generatedNetwork) {
        // Use the current blogs state which might have been edited by the user!
        // The 'blogs' state contains the preview data.
        const previewBlogs = blogs.filter(b => b.status === 'preview');
        
        const payload = previewBlogs.map(b => ({
             campaign_id: campaign.id,
             domain: b.domain,
             template_style: 'neon',
             configuration: b.configuration, // This contains the potentially edited title/author etc
             is_active: true
        }));

        if (payload.length > 0) {
            const { data, error } = await supabase.from('blog_instances').insert(payload).select();
            if (error) throw error;
            createdBlogs = data || [];
        }

      } else {
        // Fallback to random generation if no AI blueprint exists
        const templates = ['neon', 'minimal', 'magazine'];
        const layers = campaign.design_preference?.layers || 2;
        const layerCounts = campaign.design_preference?.layerCounts && campaign.design_preference.layerCounts.length > 0
          ? campaign.design_preference.layerCounts
          : Array.from({ length: layers }).map(() => 5);

        const newBlogs: any[] = [];
        const blogsByLayer: { [key: number]: any[] } = {};

        for (let layer = 1; layer <= layers; layer++) {
          blogsByLayer[layer] = [];
          const count = layerCounts[layer - 1] || 5;
          for (let i = 0; i < count; i++) {
            let targetUrl = '';
            if (layer === 1) {
              targetUrl = campaign.client_website;
            } else {
              const previousLayerBlogs = blogsByLayer[layer - 1];
              if (previousLayerBlogs && previousLayerBlogs.length > 0) {
                const randomParent = previousLayerBlogs[Math.floor(Math.random() * previousLayerBlogs.length)];
                targetUrl = `/blog/${randomParent.domain}`;
              }
            }

            const domain = `${campaign.niche.toLowerCase().replace(/\s+/g, '-')}-l${layer}-${i + 1}-${Math.random().toString(36).substring(7)}.com`;

            const blog = {
              campaign_id: campaign.id,
              domain,
              template_style: 'neon', 
              configuration: {
                title: `${campaign.niche} Insights (Tier ${layer})`,
                theme: 'neon',
                layer,
                target_url: targetUrl,
                articles: campaign.design_preference?.articlesPerSite || 3
              },
              is_active: true
            };

            newBlogs.push(blog);
            blogsByLayer[layer].push(blog);
          }
        }

        const { data, error } = await supabase
          .from('blog_instances')
          .insert(newBlogs)
          .select();

        if (error) throw error;
        createdBlogs = data || [];
      }
      
      setBlogs([...createdBlogs]);

      // 2. GENERATE ARTICLES FOR EACH BLOG
      const articlesPerSite = campaign.design_preference?.articlesPerSite || 3;
      const totalTasks = createdBlogs.length * articlesPerSite;
      let completedTasks = 0;

      for (const blog of createdBlogs) {
        const targetUrl = blog.configuration.target_url;
        
        for (let i = 0; i < articlesPerSite; i++) {
           setGenerationProgress({ 
               current: completedTasks, 
               total: totalTasks, 
               status: `Generating content for ${blog.domain} (${i+1}/${articlesPerSite})...` 
           });
           
           try {
             const response = await fetch('/api/generate-article', {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({
                 topic: campaign.niche,
                 keywords: Array.isArray(campaign.keywords) ? campaign.keywords.join(', ') : campaign.keywords,
                 targetUrl: targetUrl,
                 targetAnchor: "Learn More",
                 style: 'Professional'
               })
             });
             
             if (!response.ok) throw new Error('AI generation failed');
             const articleData = await response.json();
             
             await supabase.from('articles').insert({
               blog_id: blog.id,
               title: articleData.title,
               slug: articleData.slug,
               excerpt: articleData.excerpt,
               content_structure: articleData.content_structure,
               is_static: false,
               published_at: new Date().toISOString()
             });
             
             completedTasks++;
           } catch (err) {
             console.error(`Failed to generate article for ${blog.domain}:`, err);
             // Fallback
             await supabase.from('articles').insert({
               blog_id: blog.id,
               title: `Static Backup: ${campaign.niche}`,
               slug: `static-${Date.now()}`,
               content_structure: { 
                 heroImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b",
                 sections: [{type:'paragraph', text: 'AI Generation Failed. Static Content.'}] 
               },
               is_static: true,
               published_at: new Date().toISOString()
             });
             completedTasks++;
           }
        }
      }

      setGenerationProgress(null);
      
      // Update campaign status
      await supabase
        .from('campaigns')
        .update({ status: 'active' })
        .eq('id', campaign.id);

      setCampaign({ ...campaign, status: 'active' });
      
      const { data: refreshedBlogs } = await supabase
          .from('blog_instances')
          .select('*')
          .eq('campaign_id', campaign.id);
      
      if (refreshedBlogs) setBlogs(refreshedBlogs);

    } catch (error) {
      console.error('Error generating websites:', error);
      alert('Failed to generate websites');
    } finally {
      setGenerating(false);
      setGenerationProgress(null);
    }
  };

  const updateNode = (id: string, field: string, value: string) => {
    setBlogs(blogs.map(b => {
        if (b.id === id) {
            const newConfig = { ...b.configuration };
            // Need to safely handle nested updates
            if (!newConfig.ai_identity) {
                 newConfig.ai_identity = { name: '', tagline: '', author_name: '', contact_email: '' };
            }
            if (field === 'name') newConfig.ai_identity.name = value;
            if (field === 'author') newConfig.ai_identity.author_name = value;
            if (field === 'domain') b.domain = value; 
            
            return { ...b, configuration: newConfig, domain: field === 'domain' ? value : b.domain };
        }
        return b;
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!campaign) {
    return <div>Network not found</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 relative">
       {/* Generation Overlay */}
       {generationProgress && (
         <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center">
            <div className="bg-card border border-white/10 p-8 rounded-xl max-w-md w-full space-y-6 text-center">
               <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
               <div>
                 <h3 className="text-xl font-bold mb-2">Deploying Network</h3>
                 <p className="text-muted-foreground">{generationProgress.status}</p>
               </div>
               <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                 <motion.div 
                   className="h-full bg-primary"
                   initial={{ width: 0 }}
                   animate={{ width: `${(generationProgress.current / generationProgress.total) * 100}%` }}
                 />
               </div>
               <p className="text-xs text-muted-foreground">This may take a few minutes as we generate unique SEO content for each site.</p>
            </div>
         </div>
       )}
       
       {/* Edit Modal */}
       {editNode && (
         <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-card border border-white/10 p-6 rounded-xl w-full max-w-lg space-y-4">
               <h3 className="text-lg font-bold">Edit Node Identity</h3>
               <div className="space-y-3">
                 <div>
                   <label className="text-xs font-medium text-muted-foreground">Blog Name</label>
                   <input 
                     className="w-full bg-black/20 border border-white/10 rounded p-2 text-white"
                     value={editNode.configuration?.ai_identity?.name || ''}
                     onChange={(e) => {
                        const updated = { ...editNode, configuration: { ...editNode.configuration, ai_identity: { ...editNode.configuration.ai_identity, name: e.target.value } } };
                        setEditNode(updated);
                        updateNode(editNode.id, 'name', e.target.value);
                     }}
                   />
                 </div>
                 <div>
                   <label className="text-xs font-medium text-muted-foreground">Domain</label>
                   <input 
                     className="w-full bg-black/20 border border-white/10 rounded p-2 text-white"
                     value={editNode.domain}
                     onChange={(e) => {
                        const updated = { ...editNode, domain: e.target.value };
                        setEditNode(updated);
                        updateNode(editNode.id, 'domain', e.target.value);
                     }}
                   />
                 </div>
                 <div>
                   <label className="text-xs font-medium text-muted-foreground">Author</label>
                   <input 
                     className="w-full bg-black/20 border border-white/10 rounded p-2 text-white"
                     value={editNode.configuration?.ai_identity?.author_name || ''}
                     onChange={(e) => {
                        const updated = { ...editNode, configuration: { ...editNode.configuration, ai_identity: { ...editNode.configuration.ai_identity, author_name: e.target.value } } };
                        setEditNode(updated);
                        updateNode(editNode.id, 'author', e.target.value);
                     }}
                   />
                 </div>
               </div>
               <div className="flex justify-end gap-2 pt-2">
                 <button onClick={() => setEditNode(null)} className="px-4 py-2 bg-primary text-black rounded font-bold">Done</button>
               </div>
            </div>
         </div>
       )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-sm text-muted-foreground hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </button>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            {campaign.client_website}
            <span className={`text-sm px-3 py-1 rounded-full border ${
              campaign.status === 'active' 
                ? 'bg-green-500/10 border-green-500/20 text-green-500' 
                : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500'
            }`}>
              {campaign.status.toUpperCase()}
            </span>
          </h2>
          <p className="text-muted-foreground">
            Niche: <span className="text-white">{campaign.niche}</span> • 
            Keywords: <span className="text-white">{Array.isArray(campaign.keywords) ? campaign.keywords.join(', ') : campaign.keywords}</span>
          </p>
        </div>
        
        {/* Always show the Create Websites button if there are any preview blogs, or if there are NO blogs at all */}
        {(blogs.length === 0 || blogs.some(b => b.status === 'preview')) && (
          <button
            onClick={handleCreateWebsites}
            disabled={generating}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 transition-colors shadow-[0_0_20px_rgba(0,212,255,0.3)] disabled:opacity-50"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating Network...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                {blogs.some(b => b.status === 'preview') ? 'Confirm & Create Websites' : 'Create Websites'}
              </>
            )}
          </button>
        )}
      </div>

      {/* Network Map / Blog List */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            Network Topology ({blogs.length} Nodes)
            {blogs.some(b => b.status === 'preview') && (
              <span className="text-xs bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded border border-yellow-500/20">
                PREVIEW MODE - NOT DEPLOYED
              </span>
            )}
          </h3>
        </div>

        {blogs.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-12 rounded-xl border border-dashed border-white/20 bg-white/5 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
              <Settings className="w-8 h-8 text-muted-foreground" />
            </div>
            <h4 className="text-lg font-bold mb-2">Ready to Deploy</h4>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              Your campaign configuration is complete. Click the "Create Websites" button to generate and deploy your PBN nodes.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-8">
            {[...new Set(blogs.map(b => b.configuration?.layer || 1))].sort().map((layer) => (
              <div key={layer} className="space-y-4">
                <h4 className="text-lg font-bold text-muted-foreground border-b border-white/10 pb-2 flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Tier {layer} Nodes
                  <span className="text-xs font-normal ml-auto">
                    {layer === 1 ? 'Links to Money Site' : `Links to Tier ${layer - 1}`}
                  </span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {blogs.filter(b => (b.configuration?.layer || 1) === layer).map((blog) => (
                    <motion.div
                      key={blog.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`group p-6 rounded-xl border bg-card transition-all relative overflow-hidden ${
                         blog.status === 'preview' 
                           ? 'border-dashed border-yellow-500/30 bg-yellow-500/5' 
                           : 'border-white/10 hover:border-primary/50'
                      }`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative z-10">
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center font-bold text-lg">L{layer}</div>
                          {blog.status === 'preview' ? (
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setEditNode(blog)}
                                    className="p-1.5 hover:bg-white/10 rounded text-muted-foreground hover:text-white transition-colors"
                                    title="Edit Identity"
                                >
                                    <Edit className="w-3 h-3" />
                                </button>
                                <span className="text-xs text-yellow-500 flex items-center gap-1 font-mono uppercase">
                                <Loader2 className="w-3 h-3 animate-pulse" /> Pending
                                </span>
                            </div>
                          ) : (
                            <a href={`/blog/${blog.domain}`} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">View Site <ExternalLink className="w-3 h-3" /></a>
                          )}
                        </div>
                        <h4 className="font-bold truncate mb-1 text-lg text-white">{blog.configuration?.ai_identity?.name || blog.domain}</h4>
                        <div className="text-xs font-mono text-primary mb-3">{blog.domain}</div>
                        
                        <div className="space-y-3 mt-3">
                          <div className="grid grid-cols-2 gap-2 text-xs">
                             <div className="bg-white/5 p-2 rounded">
                               <div className="text-muted-foreground mb-1">Author</div>
                               <div className="font-medium truncate">{blog.configuration?.ai_identity?.author_name || 'AI Author'}</div>
                             </div>
                             <div className="bg-white/5 p-2 rounded">
                               <div className="text-muted-foreground mb-1">Theme</div>
                               <div className="font-medium capitalize text-green-400">{blog.template_style}</div>
                             </div>
                          </div>
                          
                          {blog.configuration?.target_url && (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-white/5 p-2 rounded truncate" title={blog.configuration.target_url}>
                              <ArrowRight className="w-3 h-3 text-primary shrink-0" />
                              <span className="truncate">Target: {blog.configuration.target_url}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};