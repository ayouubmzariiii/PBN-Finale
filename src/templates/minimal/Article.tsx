import React from 'react';
import { useParams } from 'react-router-dom';

export const MinimalArticle = () => {
  const { articleSlug } = useParams();

  const article = {
    title: articleSlug?.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    date: "December 12, 2024",
    content: `
      <p>The essence of minimalism is not about having less, but about making room for what truly matters. In digital design, this philosophy translates to stripping away the superfluous to let the content shine.</p>
      <p>When we reduce visual noise, we increase focus. Users can engage more deeply with the narrative when they aren't bombarded by pop-ups, sidebars, and flashy animations.</p>
      <h3>The Power of White Space</h3>
      <p>White space is an active element of design. It creates breathing room for the eyes and mind. It dictates the pace of reading and emphasizes the hierarchy of information.</p>
      <p>By embracing simplicity, we create experiences that are not only beautiful but also respectful of the user's attention and time.</p>
    `
  };

  return (
    <article className="mt-12 max-w-2xl mx-auto">
      <header className="text-center mb-16">
        <div className="text-xs font-sans font-bold tracking-widest uppercase text-stone-400 mb-4">
          {article.date}
        </div>
        <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-8">
          {article.title}
        </h1>
        <div className="w-12 h-1 bg-stone-800 mx-auto" />
      </header>

      <div 
        className="prose prose-lg prose-stone font-serif mx-auto
          prose-headings:font-bold prose-headings:font-sans
          prose-p:leading-loose"
        dangerouslySetInnerHTML={{ __html: article.content }} 
      />
    </article>
  );
};
