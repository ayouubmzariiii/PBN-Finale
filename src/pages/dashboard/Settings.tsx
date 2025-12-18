import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { User, Shield, Key, Bell } from 'lucide-react';

export const Settings = () => {
  const { user, signOut } = useAuth();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user?.user_metadata?.full_name) {
      setName(user.user_metadata.full_name);
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: name }
      });

      if (error) throw error;
      setMessage('Profile updated successfully!');
    } catch (error: any) {
      setMessage('Error updating profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground mt-2">Manage your account and preferences.</p>
      </div>

      <div className="grid gap-6">
        {/* Profile Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-xl bg-card border border-white/10"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 rounded-lg bg-primary/10">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Profile Information</h3>
              <p className="text-sm text-muted-foreground">Update your personal details.</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4 w-full">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email Address</label>
              <input 
                type="email" 
                value={user?.email || ''} 
                disabled 
                className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-muted-foreground cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Full Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="Enter your name"
              />
            </div>

            {message && (
              <div className={`text-sm p-3 rounded ${message.includes('success') ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                {message}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="px-4 py-2 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </motion.div>

        {/* Security Section (Placeholder) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-xl bg-card border border-white/10 opacity-75"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 rounded-lg bg-white/5">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Security</h3>
              <p className="text-sm text-muted-foreground">Password and authentication settings.</p>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 rounded-lg bg-white/5">
             <div>
               <h4 className="font-bold">Password</h4>
               <p className="text-sm text-muted-foreground">Last changed 3 months ago</p>
             </div>
             <button className="px-4 py-2 text-sm border border-white/10 rounded-lg hover:bg-white/5 transition-colors">
               Change Password
             </button>
          </div>
        </motion.div>

        {/* Sign Out Zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 rounded-xl bg-red-500/5 border border-red-500/10"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-red-400">Sign Out</h3>
              <p className="text-sm text-muted-foreground">Securely end your session.</p>
            </div>
            <button 
              onClick={signOut}
              className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-colors"
            >
              Log Out
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
