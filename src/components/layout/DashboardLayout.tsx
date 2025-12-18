import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Globe, Settings, LogOut } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

import { useAuth } from '../../context/AuthContext';

const SidebarItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
        isActive 
          ? "bg-primary/10 text-primary border-r-2 border-primary" 
          : "text-muted-foreground hover:bg-white/5 hover:text-white"
      )}
    >
      <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "group-hover:text-white")} />
      <span className="font-medium">{label}</span>
    </Link>
  );
};

export const DashboardLayout = () => {
  const { signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background flex text-foreground font-sans selection:bg-primary/30">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-card/50 backdrop-blur-xl fixed h-full z-50">
        <div className="p-6">
          <h1 className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            PBN RACER
          </h1>
        </div>
        
        <nav className="px-4 space-y-2 mt-4">
          <SidebarItem to="/dashboard" icon={LayoutDashboard} label="Overview" />
          <SidebarItem to="/dashboard/networks" icon={Globe} label="Networks" />
          <SidebarItem to="/dashboard/settings" icon={Settings} label="Settings" />
        </nav>

        {/* Only show Sign Out if user is logged in (though we are in no-login mode, it might still happen) */}
        <div className="absolute bottom-0 w-full p-4 border-t border-white/10">
          {/* We can keep it or hide it. If we hide it, the bottom area is empty. 
              Let's change it to just be hidden if !user, or maybe a "Login" button? 
              User said "needs no login", so let's just hide the auth controls to avoid confusion.
           */}
          <button 
            onClick={() => signOut()}
            className="flex items-center gap-3 px-4 py-3 text-muted-foreground hover:text-destructive transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
