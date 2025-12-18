import React from 'react';
import { Outlet, useParams, Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export const MagazineLayout = () => {
  const { domain } = useParams();
  
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      {/* Top Bar */}
      <div className="bg-slate-900 text-white text-xs font-bold py-2 px-4 text-center tracking-widest">
        TRENDING: AI REVOLUTION • CRYPTO MARKETS • DESIGN WEEK 2024
      </div>

      {/* Header */}
      <header className="border-b-4 border-black py-6 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-sm font-bold uppercase tracking-wider">{new Date().toDateString()}</div>
          
          <Link to={`/blog/${domain}`} className="text-5xl md:text-7xl font-black tracking-tighter uppercase font-serif">
            {domain?.split('.')[0] || 'MAGAZINE'}
          </Link>
          
          <div className="flex items-center gap-4">
            <button className="font-bold text-sm uppercase border-b-2 border-transparent hover:border-black transition-all">Subscribe</button>
            <Search className="w-5 h-5" />
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-slate-200 py-4 sticky top-0 bg-white z-50">
        <div className="max-w-7xl mx-auto px-6 flex justify-center md:justify-between items-center overflow-x-auto">
          <div className="flex gap-8 text-sm font-bold uppercase tracking-wider whitespace-nowrap">
            {['News', 'Politics', 'Tech', 'Culture', 'Style', 'Opinion'].map(cat => (
              <Link key={cat} to={`/blog/${domain}/category/${cat.toLowerCase()}`} className="hover:text-red-600 transition-colors">
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <Outlet />
      </main>

      <footer className="bg-slate-900 text-white py-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-2xl font-black mb-6 font-serif">{domain?.split('.')[0]}</h3>
            <p className="text-slate-400">Delivering the most important stories of our time with depth, accuracy, and style.</p>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-widest mb-6">Sections</h4>
            <div className="grid grid-cols-2 gap-2 text-sm text-slate-400">
              <Link to="#" className="hover:text-white">World</Link>
              <Link to="#" className="hover:text-white">Tech</Link>
              <Link to="#" className="hover:text-white">Business</Link>
              <Link to="#" className="hover:text-white">Science</Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-widest mb-6">Newsletter</h4>
            <input type="email" placeholder="Email address" className="w-full bg-slate-800 border-none p-3 mb-2 text-white" />
            <button className="w-full bg-red-600 text-white font-bold uppercase py-3 hover:bg-red-700 transition-colors">Sign Up</button>
          </div>
        </div>
      </footer>
    </div>
  );
};
