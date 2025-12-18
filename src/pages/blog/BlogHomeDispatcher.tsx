import React from 'react';
import { useBlogContext } from '../../context/BlogContext';
import { NeonHome } from '../../templates/neon/Home';
import { MinimalHome } from '../../templates/minimal/Home';
import { MagazineHome } from '../../templates/magazine/Home';

export const BlogHomeDispatcher = () => {
  const { template } = useBlogContext();
  switch (template) {
    case 'minimal': return <MinimalHome />;
    case 'magazine': return <MagazineHome />;
    default: return <NeonHome />;
  }
};
