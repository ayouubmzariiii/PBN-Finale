import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Tag, Share2 } from 'lucide-react';
import { BlogSidebar } from './Sidebar';

export const NeonArticle = () => {
  const { articleSlug, domain } = useParams();

  // Mock data - in real app would fetch based on slug
  const article = {
    title: articleSlug?.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    category: "Technology",
    date: "Dec 12, 2024",
    author: "Alex Morgan",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
    content: `
      <p class="lead">The digital landscape is evolving at an unprecedented pace. As we move further into the decade, the boundaries between physical and digital reality are becoming increasingly blurred.</p>
      
      <h2>The Rise of Interconnected Systems</h2>
      <p>In today's hyper-connected world, the concept of a standalone website is becoming obsolete. Instead, we are seeing the emergence of complex digital ecosystems where platforms, services, and users interact in real-time. This shift is driven by advancements in cloud computing, edge processing, and high-speed connectivity.</p>
      
      <p>Developers and architects are now tasked with building systems that are not only robust and scalable but also capable of seamless integration with a myriad of other services. This requires a fundamental rethink of how we approach software design and architecture.</p>
      
      <h2>AI-Driven Content Delivery</h2>
      <p>Artificial Intelligence is playing a pivotal role in this transformation. From personalized content recommendations to automated layout optimization, AI is enabling web experiences that adapt to the user's context and preferences in real-time.</p>
      
      <blockquote>
        "The future of the web is not just about connecting documents; it's about connecting intelligence."
      </blockquote>
      
      <p>Machine learning models are now capable of generating code, writing content, and even designing user interfaces. This allows for a level of dynamism and personalization that was previously impossible to achieve manually.</p>
      
      <h2>Conclusion</h2>
      <p>As we look to the future, it is clear that the web will continue to evolve into a more intelligent, interconnected, and immersive medium. For businesses and creators, staying ahead of this curve means embracing these new technologies and rethinking their digital strategies.</p>
    `
  };

  return (
    <article className="min-h-screen bg-white">
      {/* Article Header */}
      <header className="relative h-[500px] w-full">
        <div className="absolute inset-0">
          <img 
            src={article.image} 
            alt={article.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 h-full flex flex-col justify-end pb-16 text-white">
          <div className="max-w-4xl">
            <Link 
              to={`/blog/${domain}/category/${article.category.toLowerCase()}`}
              className="inline-block px-3 py-1 mb-6 bg-primary/20 backdrop-blur-md rounded-full text-xs font-bold tracking-widest uppercase border border-primary/50 text-primary"
            >
              {article.category}
            </Link>
            <h1 className="text-4xl md:text-6xl font-black leading-tight mb-6">
              {article.title}
            </h1>
            <div className="flex items-center gap-6 text-sm font-medium text-white/80">
              <div className="flex items-center gap-2">
                <img 
                  src={`https://ui-avatars.com/api/?name=${article.author}&background=random`} 
                  alt={article.author}
                  className="w-8 h-8 rounded-full border-2 border-white/20"
                />
                {article.author}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {article.date}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Main Content */}
          <div className="lg:w-2/3">
            <div 
              className="prose prose-lg prose-zinc max-w-none 
                prose-headings:font-bold prose-headings:tracking-tight
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                prose-img:rounded-xl prose-img:shadow-lg
                prose-blockquote:border-l-primary prose-blockquote:bg-zinc-50 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-lg"
              dangerouslySetInnerHTML={{ __html: article.content }} 
            />

            {/* Tags & Share */}
            <div className="mt-12 pt-8 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-zinc-400" />
                <div className="flex gap-2">
                  {['Technology', 'Future', 'Web3'].map(tag => (
                    <span key={tag} className="bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full text-sm font-medium">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
              <button className="flex items-center gap-2 text-zinc-600 hover:text-black font-medium transition-colors">
                <Share2 className="w-4 h-4" />
                Share Article
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <BlogSidebar />
        </div>
      </div>
    </article>
  );
};