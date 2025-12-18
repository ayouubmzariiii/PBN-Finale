import React from 'react';
import { useBlogContext } from '../../context/BlogContext';
import { NeonArticle } from '../../templates/neon/Article';
import { MinimalArticle } from '../../templates/minimal/Article';
import { MagazineArticle } from '../../templates/magazine/Article';

export const BlogArticleDispatcher = () => {
  const { template } = useBlogContext();
  switch (template) {
    case 'minimal': return <MinimalArticle />;
    case 'magazine': return <MagazineArticle />;
    default: return <NeonArticle />;
  }
};
