import React from 'react';
import { useParams } from 'react-router-dom';

export const MagazineArticle = () => {
  const { articleSlug } = useParams();

  const article = {
    title: articleSlug?.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    date: "December 12, 2024",
    author: "Jonathan Reed",
    role: "Senior Editor",
    image: "https://images.unsplash.com/photo-1444653614773-995cb1ef902a?q=80&w=2076&auto=format&fit=crop",
    content: `
      <p class="drop-cap">T</p>
      <p>he world is changing faster than ever before. In the bustling streets of major metropolises and the quiet corners of rural towns, the impact of digital transformation is undeniable.</p>
      <p>Experts argue that we are at a tipping point. The convergence of AI, blockchain, and renewable energy technologies is creating a perfect storm for innovation. But with innovation comes disruption.</p>
      
      <div class="my-8 border-l-4 border-red-600 pl-6 py-2 italic text-2xl font-serif text-slate-700">
        "We are witnessing the birth of a new economic paradigm, one where data is the most valuable currency."
      </div>

      <p>This shift is not without its challenges. Privacy concerns, economic inequality, and the digital divide are issues that policymakers must address urgently. If left unchecked, these problems could undermine the very progress we seek to achieve.</p>
      <p>However, optimism remains high among industry leaders. They point to the democratization of information and the empowerment of individuals as key benefits of this new era.</p>
    `
  };

  return (
    <article className="max-w-4xl mx-auto">
      <header className="mb-12 text-center">
        <div className="flex items-center justify-center gap-2 text-red-600 font-bold uppercase text-xs tracking-widest mb-4">
          <span>Economy</span>
          <span className="w-1 h-1 bg-red-600 rounded-full" />
          <span>Deep Dive</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black font-serif leading-tight mb-8">
          {article.title}
        </h1>
        <div className="flex items-center justify-center gap-4 border-y border-slate-200 py-4">
          <div className="font-bold text-sm uppercase">{article.author}</div>
          <div className="text-slate-400 text-sm italic">{article.role}</div>
          <div className="text-slate-400 text-sm">•</div>
          <div className="text-slate-400 text-sm">{article.date}</div>
        </div>
      </header>

      <div className="aspect-[21/9] mb-12 overflow-hidden">
        <img src={article.image} className="w-full h-full object-cover" alt="Article Hero" />
      </div>

      <div className="flex gap-12">
        <div className="hidden lg:block w-48 shrink-0">
          <div className="sticky top-24 space-y-4 text-xs font-bold uppercase text-slate-400">
            <p>Share this story</p>
            <button className="block w-full border border-slate-200 py-2 hover:bg-black hover:text-white transition-colors text-black">Facebook</button>
            <button className="block w-full border border-slate-200 py-2 hover:bg-black hover:text-white transition-colors text-black">Twitter</button>
            <button className="block w-full border border-slate-200 py-2 hover:bg-black hover:text-white transition-colors text-black">LinkedIn</button>
          </div>
        </div>

        <div 
          className="prose prose-lg prose-slate font-serif max-w-none
            prose-headings:font-sans prose-headings:font-black
            prose-p:text-slate-700
            prose-a:text-red-600
            [&_.drop-cap]:float-left [&_.drop-cap]:text-7xl [&_.drop-cap]:font-black [&_.drop-cap]:leading-[0.8] [&_.drop-cap]:mr-3 [&_.drop-cap]:mt-2"
          dangerouslySetInnerHTML={{ __html: article.content }} 
        />
      </div>
    </article>
  );
};
