import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Target, Layers, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const NetworkCreate = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    // Step 1: Basics
    client_website: 'https://securevalley-training.net/en/',
    niche: 'Cyber Security',
    keywords: 'ethical hacking, cyber security training, CEH certification, penetration testing, network security, data protection',
    
    // Step 2: Topology (Defaults)
    layers: 2,
    layerCounts: [5, 5],
    articlesPerSite: 3,
    
    // Step 3: Strategy (Defaults)
    backlinkType: 'Contextual',
    dripFeedDays: 0 // Default to 0 or remove if not needed, but keeping for type safety
  });

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  useEffect(() => {
    setFormData(prev => {
      const counts = [...(prev.layerCounts || [])];
      const l = prev.layers;
      if (counts.length < l) {
        while (counts.length < l) counts.push(5);
      } else if (counts.length > l) {
        counts.length = l;
      }
      return { ...prev, layerCounts: counts };
    });
  }, [formData.layers]);

  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState<{
    logs: string[];
    current: number;
    total: number;
    generatedNodes: any[];
  }>({
    logs: [],
    current: 0,
    total: 0,
    generatedNodes: []
  });

  const handleSubmit = async () => {
    setGenerating(true);
    setProgress({ logs: [], current: 0, total: 0, generatedNodes: [] });

    // Connect to local AI server
    const eventSource = new EventSource('http://localhost:3001/api/generate-network', {
      withCredentials: false
    });

    // Use fetch to trigger the POST request (since EventSource only does GET, but we need to send data)
    // Actually, standard EventSource doesn't support POST body. 
    // We'll use a fetch to start the job, then the server could return a job ID to subscribe to.
    // OR, we can just use the fetch stream reader approach which is cleaner for modern apps.
    
    // Let's switch to fetch with readable stream
    try {
      const response = await fetch('http://localhost:3001/api/generate-network', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No readable stream');

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');
        
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            const type = line.split('\n')[0].replace('event: ', '');
            const dataStr = line.split('\n')[1]?.replace('data: ', '');
            
            if (!dataStr) continue;
            const data = JSON.parse(dataStr);

            if (type === 'log') {
              setProgress(p => ({ ...p, logs: [...p.logs, data.message] }));
            } else if (type === 'progress') {
              setProgress(p => ({ 
                ...p, 
                current: data.current, 
                total: data.total,
                generatedNodes: [...p.generatedNodes, data.node]
              }));
            } else if (type === 'complete') {
              // Final save to Supabase
              await saveToSupabase(data.networkData);
              return; // Exit loop
            } else if (type === 'error') {
              throw new Error(data.message);
            }
          }
        }
      }
    } catch (error: any) {
      console.error('Generation failed:', error);
      alert('AI Generation failed: ' + error.message);
      setGenerating(false);
    }
  };

  const saveToSupabase = async (networkData: any) => {
    try {
      console.log('Saving to Supabase...');
      const { data, error } = await supabase.from('campaigns').insert({
        user_id: user?.id,
        client_website: formData.client_website,
        niche: formData.niche,
        keywords: formData.keywords.split(',').map(k => k.trim()),
        status: 'active', // Active since we generated it
        design_preference: {
          layers: formData.layers,
          layerCounts: formData.layerCounts,
          articlesPerSite: formData.articlesPerSite,
          backlinkType: formData.backlinkType,
          dripFeedDays: formData.dripFeedDays,
          generatedNetwork: networkData // Store the full structure
        }
      }).select().single();

      if (error) throw error;

      // Ideally we would also insert into 'blog_instances' table here for each node
      // But for now, storing in the JSON column is a good start
      
      navigate(`/dashboard/network/${data.id}`);
    } catch (error: any) {
      console.error('Error saving:', error);
      alert('Failed to save network: ' + error.message);
    } finally {
      setGenerating(false);
    }
  };

  if (generating) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-4xl space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 animate-pulse">
              CONSTRUCTING NEURAL NETWORK
            </h2>
            <p className="text-xl text-muted-foreground">
              Forging {progress.total} unique digital identities via Gemma AI...
            </p>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-white/5 h-4 rounded-full overflow-hidden border border-white/10">
            <motion.div 
              className="h-full bg-blue-600"
              initial={{ width: 0 }}
              animate={{ width: `${(progress.current / (progress.total || 1)) * 100}%` }}
              transition={{ type: "spring", stiffness: 50 }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-[400px]">
            {/* Terminal Logs */}
            <div className="bg-black/50 border border-white/10 rounded-xl p-4 font-mono text-sm overflow-y-auto custom-scrollbar">
              <div className="text-blue-400 mb-2">$ init_sequence --model gemma3:4b</div>
              {progress.logs.map((log, i) => (
                <div key={i} className="text-zinc-400 mb-1">
                  <span className="text-zinc-600 mr-2">[{new Date().toLocaleTimeString()}]</span>
                  {log}
                </div>
              ))}
              <div className="animate-pulse text-blue-500">_</div>
            </div>

            {/* Live Preview */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 relative overflow-hidden">
              <h3 className="text-lg font-bold mb-4 border-b border-white/10 pb-2">Latest Node Fabricated</h3>
              {progress.generatedNodes.length > 0 ? (
                <motion.div 
                  key={progress.generatedNodes.length}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground">IDENTITY</div>
                    <div className="text-xl font-bold text-white">{progress.generatedNodes[progress.generatedNodes.length-1].name}</div>
                    <div className="text-blue-400 font-mono text-sm">{progress.generatedNodes[progress.generatedNodes.length-1].domain}</div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-black/20 rounded-lg">
                      <div className="text-xs text-muted-foreground mb-1">AUTHOR</div>
                      <div className="font-medium">{progress.generatedNodes[progress.generatedNodes.length-1].author_name}</div>
                    </div>
                    <div className="p-3 bg-black/20 rounded-lg">
                      <div className="text-xs text-muted-foreground mb-1">CONTACT</div>
                      <div className="font-medium truncate">{progress.generatedNodes[progress.generatedNodes.length-1].contact_email}</div>
                    </div>
                  </div>

                  <div className="p-3 bg-black/20 rounded-lg">
                    <div className="text-xs text-muted-foreground mb-1">MISSION</div>
                    <div className="text-sm italic text-zinc-400">"{progress.generatedNodes[progress.generatedNodes.length-1].tagline}"</div>
                  </div>
                </motion.div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Waiting for data stream...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Create New Network</h2>
        <p className="text-muted-foreground mt-2">Configure your website network parameters.</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-4 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border transition-colors duration-300 ${
              step >= s 
                ? 'bg-blue-600 text-white border-blue-600' 
                : 'bg-transparent text-muted-foreground border-white/20'
            }`}>
              {s}
            </div>
            {s < 3 && (
              <div className={`w-12 h-[1px] transition-colors duration-300 ${
                step > s ? 'bg-blue-600' : 'bg-white/10'
              }`} />
            )}
          </div>
        ))}
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <div className="grid gap-6 p-8 rounded-xl border border-white/10 bg-card/50 backdrop-blur-sm min-h-[400px]">
          
          {/* STEP 1: BASICS */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Network Basics
              </h3>
              
              <label className="block">
                <span className="text-sm font-medium mb-2 block">Target Website URL</span>
                <input 
                  type="text" 
                  value={formData.client_website}
                  onChange={(e) => setFormData({...formData, client_website: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-lg py-3 px-4 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium mb-2 block">Primary Niche</span>
                <select 
                  value={formData.niche}
                  onChange={(e) => setFormData({...formData, niche: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-lg py-3 px-4 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all appearance-none text-white [&>option]:bg-zinc-900"
                >
                  <option value="Technology">Technology</option>
                  <option value="Finance">Finance</option>
                  <option value="Health">Health & Fitness</option>
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-medium mb-2 block">Keywords</span>
                <textarea 
                  rows={3}
                  value={formData.keywords}
                  onChange={(e) => setFormData({...formData, keywords: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-lg py-3 px-4 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all resize-none"
                />
              </label>
            </div>
          )}

          {/* STEP 2: TOPOLOGY */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" />
                Network Structure
              </h3>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Network Layers (Tiers)</span>
                <span className="text-blue-600 font-bold">{formData.layers}</span>
              </div>
              <input 
                type="range" min="1" max="5" step="1"
                value={formData.layers}
                onChange={(e) => setFormData({...formData, layers: parseInt(e.target.value)})}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-xs text-muted-foreground mt-2">Adjust tiers for tiered link flow.</p>
            </div>

            <div className="space-y-4">
              <div className="text-sm font-medium">Websites per Layer</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {formData.layerCounts.map((count, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-primary/50 transition-all group">
                    <div className="text-xs text-muted-foreground mb-2 group-hover:text-primary transition-colors">Layer {idx + 1}</div>
                    <div className="flex items-center justify-between gap-2">
                      <button 
                        onClick={() => {
                          const next = [...formData.layerCounts];
                          next[idx] = Math.max(1, count - 1);
                          setFormData({ ...formData, layerCounts: next });
                        }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-black/20 hover:bg-black/40 text-muted-foreground hover:text-white transition-colors"
                      >
                        -
                      </button>
                      <div className="text-xl font-bold font-mono">{count}</div>
                      <button 
                        onClick={() => {
                          const next = [...formData.layerCounts];
                          next[idx] = Math.min(50, count + 1);
                          setFormData({ ...formData, layerCounts: next });
                        }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-black/20 hover:bg-black/40 text-muted-foreground hover:text-white transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-xs text-muted-foreground text-right">Total nodes: {formData.layerCounts.reduce((a,b)=>a+b,0)}</div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">Articles per Website</div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium">Articles</span>
                <span className="text-blue-600 font-bold">{formData.articlesPerSite}</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                step="1"
                value={formData.articlesPerSite}
                onChange={(e) => setFormData({ ...formData, articlesPerSite: Math.max(1, Math.min(20, parseInt(e.target.value) || 1)) })}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-xs text-muted-foreground">Static demo articles will be generated for each site.</p>
            </div>
          </div>
            </div>
          )}

          {/* STEP 3: STRATEGY */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                SEO Strategy
              </h3>

              <div className="grid gap-6">
                <label className="block">
                  <span className="text-sm font-medium mb-2 block">Backlink Placement</span>
                  <div className="grid grid-cols-2 gap-4">
                    {['Contextual', 'Footer', 'Sidebar', 'Mixed'].map((type) => (
                      <div 
                        key={type}
                        onClick={() => setFormData({...formData, backlinkType: type})}
                        className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          formData.backlinkType === type 
                            ? 'border-primary bg-primary/10 text-primary' 
                            : 'border-white/10 bg-black/20 hover:border-white/30'
                        }`}
                      >
                        <div className="font-bold">{type}</div>
                      </div>
                    ))}
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6 border-t border-white/10 mt-auto">
            <button 
              onClick={prevStep}
              disabled={step === 1}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                step === 1 ? 'opacity-0 pointer-events-none' : 'hover:bg-white/5 text-muted-foreground hover:text-white'
              }`}
            >
              Back
            </button>

            {step < 3 ? (
              <button 
                onClick={nextStep}
                className="flex items-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors"
              >
                Next Step
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 transition-colors shadow-[0_0_20px_rgba(0,212,255,0.3)] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Launch Network
                    <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
