import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, User, Calendar } from 'lucide-react';
import { BlogSidebar } from './Sidebar';

export const NeonHome = () => {
  const { domain } = useParams();

  const featuredPost = {
    id: 'featured-1',
    title: "The Future of Digital Ecosystems",
    excerpt: "Exploring how interconnected web networks are reshaping the way we consume content and interact with digital brands in the modern era.",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
    author: "Alex Morgan",
    date: "Dec 12, 2024",
    slug: "future-of-digital-ecosystems"
  };

  const recentPosts = [
    {
      id: 1,
      title: "Sustainable Tech Architecture",
      category: "Technology",
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070&auto=format&fit=crop",
      author: "Sarah Chen",
      date: "Dec 10, 2024",
      slug: "sustainable-tech-architecture"
    },
    {
      id: 2,
      title: "Minimalism in User Interface",
      category: "Design",
      image: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?q=80&w=2070&auto=format&fit=crop",
      author: "Marcus Johnson",
      date: "Dec 08, 2024",
      slug: "minimalism-in-user-interface"
    },
    {
      id: 3,
      title: "The Psychology of Color",
      category: "Design",
      image: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2070&auto=format&fit=crop",
      author: "Emma Wilson",
      date: "Dec 05, 2024",
      slug: "psychology-of-color"
    },
    {
      id: 4,
      title: "Remote Work Revolution",
      category: "Business",
      image: "https://images.unsplash.com/photo-1593642632823-8f78536788c6?q=80&w=2070&auto=format&fit=crop",
      author: "David Lee",
      date: "Dec 03, 2024",
      slug: "remote-work-revolution"
    }
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="relative h-[600px] overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={featuredPost.image} 
            alt="Hero" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 h-full flex flex-col justify-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <span className="inline-block px-3 py-1 mb-6 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold tracking-widest uppercase border border-white/30">
              Featured Story
            </span>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight hover:text-white/90 transition-colors">
              <Link to={`/blog/${domain}/article/${featuredPost.slug}`}>
                {featuredPost.title}
              </Link>
            </h1>
            <p className="text-xl text-white/90 mb-8 max-w-2xl leading-relaxed">
              {featuredPost.excerpt}
            </p>
            <div className="flex items-center gap-6 text-sm font-medium">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {featuredPost.author}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {featuredPost.date}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Left Column: Recent Posts */}
          <div className="lg:w-2/3 space-y-16">
            <div className="flex items-end justify-between border-b border-zinc-200 pb-4 mb-8">
              <h2 className="text-3xl font-bold tracking-tight">Recent Articles</h2>
              <Link to={`/blog/${domain}/category/all`} className="text-sm font-bold flex items-center gap-1 hover:text-primary transition-colors">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid gap-12">
              {recentPosts.map((post) => (
                <article key={post.id} className="group flex flex-col md:flex-row gap-8 items-start">
                  <div className="w-full md:w-1/2 aspect-[16/10] overflow-hidden rounded-xl bg-zinc-100">
                    <Link to={`/blog/${domain}/article/${post.slug}`}>
                      <img 
                        src={post.image} 
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3 text-xs font-bold tracking-wider text-zinc-500 uppercase">
                      <span className="text-primary">{post.category}</span>
                      <span>•</span>
                      <span>{post.date}</span>
                    </div>
                    <h3 className="text-2xl font-bold group-hover:text-zinc-600 transition-colors leading-tight">
                      <Link to={`/blog/${domain}/article/${post.slug}`}>
                        {post.title}
                      </Link>
                    </h3>
                    <p className="text-zinc-600 leading-relaxed">
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam...
                    </p>
                    <div className="flex items-center gap-2 text-sm font-bold pt-2">
                      <img 
                        src={`https://ui-avatars.com/api/?name=${post.author}&background=random`} 
                        alt={post.author}
                        className="w-6 h-6 rounded-full"
                      />
                      {post.author}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Right Column: Sidebar */}
          <BlogSidebar />
        </div>
      </section>
    </>
  );
};