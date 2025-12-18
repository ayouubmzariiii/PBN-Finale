import React from 'react';
import { Link, useParams } from 'react-router-dom';

export const BlogSidebar = () => {
  const { domain } = useParams();

  return (
    <aside className="lg:w-1/3 space-y-12">
      {/* Newsletter */}
      <div className="bg-zinc-50 p-8 rounded-2xl border border-zinc-100">
        <h3 className="text-xl font-bold mb-4">Subscribe to our newsletter</h3>
        <p className="text-zinc-600 mb-6 text-sm">
          Get the latest insights and trends delivered directly to your inbox. No spam, just quality content.
        </p>
        <div className="space-y-3">
          <input 
            type="email" 
            placeholder="Your email address" 
            className="w-full px-4 py-3 rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-black/5"
          />
          <button className="w-full px-4 py-3 bg-black text-white font-bold rounded-lg hover:bg-zinc-800 transition-colors">
            Subscribe
          </button>
        </div>
      </div>

      {/* Popular Tags */}
      <div>
        <h3 className="text-lg font-bold mb-6 pb-2 border-b border-zinc-100">Popular Topics</h3>
        <div className="flex flex-wrap gap-2">
          {['Innovation', 'Startups', 'Coding', 'UX Design', 'Marketing', 'AI', 'Blockchain'].map(tag => (
            <Link 
              key={tag} 
              to={`/blog/${domain}/category/${tag.toLowerCase()}`}
              className="px-3 py-1 bg-white border border-zinc-200 rounded-full text-sm hover:border-black hover:bg-black hover:text-white transition-all"
            >
              #{tag}
            </Link>
          ))}
        </div>
      </div>

      {/* About Widget */}
      <div>
        <h3 className="text-lg font-bold mb-6 pb-2 border-b border-zinc-100">About Us</h3>
        <p className="text-zinc-600 leading-relaxed mb-4">
          We are a digital publication dedicated to exploring the intersection of technology, design, and culture.
        </p>
        <Link to={`/blog/${domain}/about`} className="text-sm font-bold underline">Read more</Link>
      </div>
    </aside>
  );
};