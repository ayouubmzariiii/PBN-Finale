import React from 'react';
import { Outlet } from 'react-router-dom';
import { BlogProvider, useBlogContext } from '../../context/BlogContext';
import { NeonLayout } from '../../templates/neon/Layout';
import { MinimalLayout } from '../../templates/minimal/Layout';
import { MagazineLayout } from '../../templates/magazine/Layout';

const LayoutDispatcher = () => {
  const { template, loading } = useBlogContext();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  switch (template) {
    case 'minimal': return <MinimalLayout />;
    case 'magazine': return <MagazineLayout />;
    case 'neon':
    default: return <NeonLayout />;
  }
};

export const BlogRoot = () => {
  return (
    <BlogProvider>
      <LayoutDispatcher />
    </BlogProvider>
  );
};
