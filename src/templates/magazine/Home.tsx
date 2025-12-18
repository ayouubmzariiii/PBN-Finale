import React from 'react';
import { useParams, Link } from 'react-router-dom';

export const MagazineHome = () => {
  const { domain } = useParams();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Main Feature - Spans 8 cols */}
      <div className="lg:col-span-8">
        <Link to={`/blog/${domain}/article/global-shift`} className="group block">
          <div className="aspect-[16/9] overflow-hidden mb-4">
            <img 
              src="https://images.unsplash.com/photo-1444653614773-995cb1ef902a?q=80&w=2076&auto=format&fit=crop" 
              alt="Feature" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div className="flex items-center gap-2 text-red-600 font-bold uppercase text-xs tracking-widest mb-2">
            <span>Cover Story</span>
            <span className="w-1 h-1 bg-red-600 rounded-full" />
            <span>5 Min Read</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black font-serif leading-tight mb-4 group-hover:text-slate-700 transition-colors">
            The Global Shift: How Economies Are Adapting to the New Digital Age
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            As markets fluctuate and technology accelerates, nations are finding new ways to compete on the global stage. We explore the winners and losers of this decade.
          </p>
        </Link>
      </div>

      {/* Sidebar / Top Stories - Spans 4 cols */}
      <div className="lg:col-span-4 space-y-8 border-l border-slate-200 pl-8 hidden lg:block">
        <h3 className="font-bold uppercase tracking-widest border-b-2 border-black pb-2">Top Stories</h3>
        {[1, 2, 3, 4].map(i => (
          <article key={i} className="group">
            <div className="text-xs text-slate-400 font-bold mb-1">TECH • 2h ago</div>
            <h4 className="text-xl font-bold font-serif leading-tight group-hover:text-red-600 transition-colors">
              <Link to={`/blog/${domain}/article/story-${i}`}>
                Silicon Valley's Latest Bet on Quantum Computing
              </Link>
            </h4>
          </article>
        ))}
      </div>

      {/* Grid of secondary stories */}
      <div className="col-span-full mt-12 pt-12 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[5, 6, 7].map(i => (
            <article key={i} className="group">
              <div className="aspect-[3/2] bg-slate-100 mb-4 overflow-hidden">
                <img 
                  src={`https://images.unsplash.com/photo-${1500000000000 + i}?w=800&auto=format&fit=crop`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="text-xs font-bold text-red-600 uppercase mb-2">Culture</div>
              <h3 className="text-2xl font-bold font-serif mb-2 leading-tight group-hover:text-slate-600">
                <Link to={`/blog/${domain}/article/culture-${i}`}>
                  Art in the Age of Artificial Intelligence
                </Link>
              </h3>
              <p className="text-slate-600 text-sm line-clamp-3">
                Can machines truly create art, or are they merely mimicking human expression? Critics and artists weigh in on the controversy.
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
