import React from 'react';
import { useParams, Link } from 'react-router-dom';

export const MinimalHome = () => {
  const { domain } = useParams();

  const posts = [
    {
      id: 1,
      title: "The Art of Slow Living in a Digital World",
      excerpt: "Finding balance and mindfulness amidst the chaos of constant connectivity.",
      date: "December 12, 2024",
      category: "Life",
      slug: "art-of-slow-living"
    },
    {
      id: 2,
      title: "Typography as Voice",
      excerpt: "How typefaces convey emotion and meaning beyond the words themselves.",
      date: "December 10, 2024",
      category: "Design",
      slug: "typography-as-voice"
    },
    {
      id: 3,
      title: "Sustainable Architecture",
      excerpt: "Building for the future with materials from the past.",
      date: "December 08, 2024",
      category: "Culture",
      slug: "sustainable-architecture"
    }
  ];

  return (
    <div className="space-y-20 mt-12">
      {posts.map((post) => (
        <article key={post.id} className="text-center max-w-2xl mx-auto">
          <div className="text-xs font-sans font-bold tracking-widest uppercase text-stone-400 mb-3">
            {post.category} — {post.date}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
            <Link to={`/blog/${domain}/article/${post.slug}`} className="hover:text-stone-600 transition-colors">
              {post.title}
            </Link>
          </h2>
          <p className="text-lg text-stone-600 leading-relaxed mb-6">
            {post.excerpt}
          </p>
          <Link 
            to={`/blog/${domain}/article/${post.slug}`}
            className="inline-block border-b border-stone-800 pb-1 text-sm font-sans font-bold tracking-wide hover:opacity-60 transition-opacity"
          >
            READ STORY
          </Link>
        </article>
      ))}
    </div>
  );
};
