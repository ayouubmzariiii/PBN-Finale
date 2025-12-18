import React from 'react';
import { Outlet, useParams, Link } from 'react-router-dom';
import { Search, Menu } from 'lucide-react';

export const MinimalLayout = () => {
  const { domain } = useParams();
  const categories = ["Technology", "Design", "Culture", "Life"];

  return (
    <div className="min-h-screen bg-[#f8f5f2] text-stone-800 font-serif selection:bg-stone-200">
      {/* Centered Navigation */}
      <nav className="py-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <Link to={`/blog/${domain}`} className="block text-4xl font-bold tracking-tight mb-6 hover:opacity-80 transition-opacity">
            {domain?.split('.')[0].replace(/-/g, ' ') || 'The Minimalist'}
          </Link>
          <div className="flex justify-center gap-8 text-sm font-sans tracking-widest uppercase text-stone-500 border-y border-stone-200 py-4">
            {categories.map(cat => (
              <Link key={cat} to={`/blog/${domain}/category/${cat.toLowerCase()}`} className="hover:text-stone-900 transition-colors">
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-6 pb-20">
        <Outlet />
      </main>

      {/* Simple Footer */}
      <footer className="border-t border-stone-200 py-12 text-center text-stone-500 font-sans text-sm">
        <p>&copy; 2024 {domain?.split('.')[0] || 'Minimalist'}. All rights reserved.</p>
        <div className="flex justify-center gap-6 mt-4">
          <Link to="#" className="hover:text-stone-900">Instagram</Link>
          <Link to="#" className="hover:text-stone-900">Twitter</Link>
          <Link to="#" className="hover:text-stone-900">RSS</Link>
        </div>
      </footer>
    </div>
  );
};
