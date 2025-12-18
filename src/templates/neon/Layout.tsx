import React from 'react';
import { Outlet, useParams, Link } from 'react-router-dom';
import { Search, Menu, Twitter, Facebook, Instagram } from 'lucide-react';

export const NeonLayout = () => {
  const { domain } = useParams();
  const categories = ["Technology", "Design", "Culture", "Business", "Science"];

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">
      {/* Navigation */}
      <nav className="border-b border-zinc-100 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to={`/blog/${domain}`} className="text-2xl font-black tracking-tighter uppercase hover:opacity-80 transition-opacity">
              {domain?.split('.')[0].replace(/-/g, ' ') || 'NEON BLOG'}
            </Link>
            <div className="hidden md:flex gap-6 text-sm font-medium text-zinc-500">
              {categories.map(cat => (
                <Link key={cat} to={`/blog/${domain}/category/${cat.toLowerCase()}`} className="hover:text-zinc-900 transition-colors">
                  {cat}
                </Link>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
              <Search className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-zinc-100 rounded-full transition-colors md:hidden">
              <Menu className="w-5 h-5" />
            </button>
            <button className="hidden md:block px-5 py-2 bg-zinc-900 text-white text-sm font-bold rounded-full hover:bg-zinc-800 transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <Outlet />

      {/* Footer */}
      <footer className="bg-zinc-900 text-white py-16 mt-auto">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-6">
              <div className="text-2xl font-black italic tracking-tighter uppercase">
                {domain?.split('.')[0].replace(/-/g, ' ') || 'NEON BLOG'}
              </div>
              <p className="text-zinc-400">
                Empowering the next generation of digital creators and innovators.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-6">Explore</h4>
              <ul className="space-y-3 text-zinc-400">
                <li><Link to={`/blog/${domain}/category/technology`} className="hover:text-white transition-colors">Technology</Link></li>
                <li><Link to={`/blog/${domain}/category/design`} className="hover:text-white transition-colors">Design</Link></li>
                <li><Link to={`/blog/${domain}/category/culture`} className="hover:text-white transition-colors">Culture</Link></li>
                <li><Link to={`/blog/${domain}/category/business`} className="hover:text-white transition-colors">Business</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-3 text-zinc-400">
                <li><Link to={`/blog/${domain}/about`} className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to={`/blog/${domain}/careers`} className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link to={`/blog/${domain}/contact`} className="hover:text-white transition-colors">Contact</Link></li>
                <li><Link to={`/blog/${domain}/privacy`} className="hover:text-white transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-6">Connect</h4>
              <div className="flex gap-4">
                <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"><Twitter className="w-5 h-5" /></a>
                <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"><Facebook className="w-5 h-5" /></a>
                <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"><Instagram className="w-5 h-5" /></a>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-500 text-sm">
            <p>&copy; 2024 PBN Network. All rights reserved.</p>
            <p>Designed with passion.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};