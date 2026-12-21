import React from 'react';

export const SkeletonCard = () => (
  <div className="animate-pulse rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
    <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
    <div className="space-y-2">
      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
    </div>
    <div className="flex gap-2 pt-2">
      <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-full w-16" />
      <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-full w-20" />
    </div>
  </div>
);

export const SkeletonList = ({ count = 4 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    {Array.from({ length: count }).map((_, idx) => (
      <SkeletonCard key={idx} />
    ))}
  </div>
);
