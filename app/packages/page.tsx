'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTracker } from '@/hooks/use-tracker';
import PackageCard from '@/components/PackageCard';
import { ChevronLeft, Search, LayoutGrid, List } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function AllPackagesPage() {
  const { packages, viewMode, setViewMode, packagesTotalWeight, refreshPackagesAndGroups } = useTracker();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    refreshPackagesAndGroups();
  }, [refreshPackagesAndGroups]);

  const filtered = packages.filter(
    p =>
      p.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.data?.RecipientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.note?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 md:py-8 pb-[max(2rem,var(--safe-bottom))]">
      <Link
        href="/"
        className="flex items-center gap-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--text)] mb-8 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Track
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">All tracked packages</h1>
          <p className="text-[var(--muted)] mt-1">{packages.length} total</p>
          <p className="mt-1 text-sm font-medium text-[var(--primary)]">{packagesTotalWeight.toFixed(2)} kg</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="pl-10 pr-4 py-2 bg-white border border-[var(--border)] rounded-xl text-sm focus:ring-2 focus:ring-[var(--primary)] w-full sm:w-64"
            />
          </div>
          <div className="flex items-center bg-white border border-[var(--border)] rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 rounded-lg transition-all',
                viewMode === 'grid' ? 'bg-[var(--primary)] text-white' : 'hover:bg-[var(--bg)]'
              )}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 rounded-lg transition-all',
                viewMode === 'list' ? 'bg-[var(--primary)] text-white' : 'hover:bg-[var(--bg)]'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div
          className={cn(
            'grid gap-6',
            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
          )}
        >
          {filtered.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} viewMode={viewMode} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center text-[var(--muted)]">
          {packages.length === 0 ? 'No packages tracked yet. Track some from the home page.' : 'No packages match your search.'}
        </div>
      )}
    </main>
  );
}
