import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Globe, TrendingUp, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { timeAgo } from '../../lib/utils';

const StatCard = ({ title, value, change, icon: Icon, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="p-6 rounded-xl bg-card border border-white/10 hover:border-primary/50 transition-colors group relative overflow-hidden"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-sm text-muted-foreground font-mono uppercase tracking-wider">{title}</p>
        <h3 className="text-3xl font-black mt-2 tracking-tight">{value}</h3>
      </div>
      <div className="p-3 rounded-lg bg-white/5 group-hover:bg-primary/20 transition-colors">
        <Icon className="w-6 h-6 text-primary" />
      </div>
    </div>
    <div className="mt-4 flex items-center gap-2 relative z-10">
      <span className="text-accent text-sm font-bold flex items-center">
        <TrendingUp className="w-3 h-3 mr-1" />
        {change}
      </span>
      <span className="text-xs text-muted-foreground">vs last month</span>
    </div>
  </motion.div>
);

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    networks: 0,
    blogs: 0,
    traffic: '84.2k', // Mock
    authority: '42', // Mock
  });
  const [recentNetworks, setRecentNetworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch networks count
        const { count: networksCount, error: networksError } = await supabase
          .from('campaigns')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        if (networksError) throw networksError;

        // Fetch active blogs count
        // First get campaign IDs
        const { data: userCampaigns } = await supabase
          .from('campaigns')
          .select('id')
          .eq('user_id', user.id);
        
        const campaignIds = userCampaigns?.map(c => c.id) || [];
        
        let blogsCount = 0;
        if (campaignIds.length > 0) {
            const { count, error: blogsError } = await supabase
            .from('blog_instances')
            .select('*', { count: 'exact', head: true })
            .in('campaign_id', campaignIds)
            .eq('is_active', true);
            
            if (!blogsError) blogsCount = count || 0;
        }

        setStats(prev => ({
            ...prev,
            networks: networksCount || 0,
            blogs: blogsCount
        }));

        // Fetch recent networks
        const { data: recent, error: recentError } = await supabase
          .from('campaigns')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3);

        if (recentError) throw recentError;
        setRecentNetworks(recent || []);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>
          <p className="text-muted-foreground mt-2">Welcome back to your command center.</p>
        </div>
        <div className="flex gap-4">
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors">
            Download Report
          </button>
          <button 
            onClick={() => navigate('/dashboard/create')}
            className="px-4 py-2 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 transition-colors shadow-[0_0_20px_rgba(0,212,255,0.3)]"
          >
            New Network
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Networks" value={stats.networks} change="+24%" icon={Activity} delay={0} />
        <StatCard title="Active Blogs" value={stats.blogs} change="+12%" icon={Globe} delay={0.1} />
        <StatCard title="Total Traffic" value={stats.traffic} change="+8.4%" icon={Users} delay={0.2} />
        <StatCard title="Avg. Authority" value={stats.authority} change="+2.1%" icon={TrendingUp} delay={0.3} />
      </div>

      {/* Recent Activity Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="rounded-xl border border-white/10 bg-card/50 backdrop-blur-sm p-6"
      >
        <h3 className="text-xl font-bold mb-6">Recent Networks</h3>
        <div className="space-y-4">
          {recentNetworks.length === 0 ? (
             <div className="text-center py-8 text-muted-foreground">
               No networks found. Start your engines!
             </div>
          ) : (
            recentNetworks.map((network, i) => (
              <div key={network.id} className="flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-transparent hover:border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-black">
                    N{i + 1}
                  </div>
                  <div>
                    <h4 className="font-bold">{network.client_website || `Network ${i + 1}`}</h4>
                    <p className="text-sm text-muted-foreground">{network.niche} • {network.backlink_strategy}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    network.status === 'active' 
                      ? 'bg-accent/20 text-accent border-accent/20' 
                      : 'bg-yellow-500/20 text-yellow-500 border-yellow-500/20'
                  }`}>
                    {network.status.toUpperCase()}
                  </span>
                  <span className="text-sm text-muted-foreground">{timeAgo(network.created_at)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
};
