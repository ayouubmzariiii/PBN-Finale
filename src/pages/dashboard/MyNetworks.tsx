import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, Plus, Loader2, Calendar, ArrowRight, ExternalLink, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

interface Campaign {
  id: string;
  client_website: string;
  niche: string;
  keywords: string[];
  status: string;
  created_at: string;
  blog_instances: { count: number }[];
}

export const MyNetworks = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, [user]);

  const fetchCampaigns = async () => {
    try {
      let query = supabase
        .from('campaigns')
        .select(`
          *,
          blog_instances (count)
        `)
        .order('created_at', { ascending: false });

      if (user) {
        query = query.eq('user_id', user.id);
      }
      
      const { data, error } = await query;

      if (error) throw error;
      setCampaigns(data || []);
    } catch (error) {
      console.error('Error fetching networks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    console.log('Delete clicked for id:', id); // Debug log
    e.stopPropagation(); // Prevent navigation when clicking delete
    
    // Add a loading state for deletion if needed, but for now just the confirm dialog
    if (!window.confirm('Are you sure you want to delete this network? This action cannot be undone.')) {
        console.log('Delete cancelled by user');
        return;
    }

    try {
      console.log('Attempting to delete related blogs...');
      
      // 0. FIRST get all blog IDs for this campaign so we can delete their articles
      const { data: blogsToDelete, error: fetchBlogsError } = await supabase
        .from('blog_instances')
        .select('id')
        .eq('campaign_id', id);
      
      if (fetchBlogsError) console.error('Error fetching blogs to delete:', fetchBlogsError);
      
      if (blogsToDelete && blogsToDelete.length > 0) {
        const blogIds = blogsToDelete.map(b => b.id);
        console.log('Deleting articles for blogs:', blogIds);
        
        // 1. Delete articles for these blogs
        const { error: articlesError } = await supabase
          .from('articles')
          .delete()
          .in('blog_id', blogIds);
          
        if (articlesError) console.error('Error deleting related articles:', articlesError);
      }

      // 2. Now delete blog instances
      const { error: blogsError } = await supabase
        .from('blog_instances')
        .delete()
        .eq('campaign_id', id);
        
      if (blogsError) console.warn('Error deleting related blogs:', blogsError);

      // 3. Then delete the campaign
      const { error } = await supabase
        .from('campaigns')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      // 4. Update local state only AFTER successful DB deletion
      setCampaigns(prev => prev.filter(c => c.id !== id));
    } catch (error) {
      console.error('Error deleting network:', error);
      alert('Failed to delete network. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Networks</h2>
          <p className="text-muted-foreground mt-2">Manage your PBN networks.</p>
        </div>
        <button 
          onClick={() => navigate('/dashboard/create')}
          className="px-4 py-2 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 transition-colors shadow-[0_0_20px_rgba(0,212,255,0.3)] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Network
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-white/10 rounded-xl bg-white/5">
          <Globe className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">No Networks Yet</h3>
          <p className="text-muted-foreground mb-6">Start building your first PBN network to improve your SEO.</p>
          <button 
            onClick={() => navigate('/dashboard/create')}
            className="px-6 py-3 bg-white/10 text-white font-bold rounded-lg hover:bg-white/20 transition-colors"
          >
            Create First Network
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {campaigns.map((campaign, i) => (
            <motion.div
              key={campaign.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => navigate(`/dashboard/network/${campaign.id}`)}
              className="group p-6 rounded-xl border border-white/10 bg-card hover:border-primary/50 transition-all cursor-pointer relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-black text-lg shadow-[0_0_15px_rgba(0,212,255,0.3)]">
                    N{campaigns.length - i}
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      {campaign.client_website}
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${
                        campaign.status === 'active' 
                          ? 'bg-green-500/10 border-green-500/20 text-green-500' 
                          : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500'
                      }`}>
                        {campaign.status.toUpperCase()}
                      </span>
                    </h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        {campaign.niche}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(campaign.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right hidden md:block">
                    <div className="text-sm text-muted-foreground">Network Size</div>
                    <div className="font-bold text-white">
                      {campaign.blog_instances?.[0]?.count > 0 
                        ? `${campaign.blog_instances[0].count} Nodes` 
                        : '0 Nodes'}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDelete(e, campaign.id)}
                    className="p-2 text-red-500 hover:text-red-400 hover:bg-red-500/20 rounded-full transition-colors z-20"
                    title="Delete Network"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
