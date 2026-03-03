'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTracker } from '@/hooks/use-tracker';
import { ChevronLeft, Download, Search, LayoutGrid, List, Calendar } from 'lucide-react';
import PackageCard from '@/components/PackageCard';
import { exportToExcel } from '@/lib/excel';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function GroupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { groups, packages, viewMode, setViewMode, refreshPackagesAndGroups } = useTracker();
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const retrackDone = useRef(false);

  const group = groups.find(g => g.id === params.id);
  const groupPackagesForRetrack = group ? packages.filter(p => p.groupId === group.id && !String(p.id).startsWith('temp-')) : [];

  useEffect(() => {
    refreshPackagesAndGroups();
  }, [refreshPackagesAndGroups]);

  useEffect(() => {
    if (!group || retrackDone.current || groupPackagesForRetrack.length === 0) return;
    retrackDone.current = true;
    (async () => {
      await Promise.all(
        groupPackagesForRetrack.map(p =>
          fetch(`/api/packages/${p.id}/retrack`, { method: 'POST', credentials: 'include' })
        )
      );
      await refreshPackagesAndGroups();
    })();
  }, [group?.id, groupPackagesForRetrack.length, refreshPackagesAndGroups]);
  
  if (!group) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <h2 className="text-2xl font-bold mb-4">Group not found</h2>
        <button onClick={() => router.push('/groups')} className="text-[var(--primary)] font-bold">Back to Groups</button>
      </div>
    );
  }

  const groupPackages = packages.filter(p => p.groupId === group.id);
  
  const filteredPackages = groupPackages.filter(p => {
    const matchesSearch = 
      p.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.note?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.data?.RecipientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.data?.FlightNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDate = !dateFilter || (p.data?.ReceivedDate && p.data.ReceivedDate.startsWith(dateFilter));
    
    return matchesSearch && matchesDate;
  });

  const totalWeight = filteredPackages.reduce((sum, p) => sum + (p.data?.weight || 0), 0);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <button 
        onClick={() => router.push('/groups')}
        className="flex items-center gap-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--text)] mb-8 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Groups
      </button>

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <h2 className="text-4xl font-bold tracking-tight mb-2">{group.name}</h2>
          <div className="flex items-center gap-4 text-sm text-[var(--muted)]">
            <span>{filteredPackages.length} Packages</span>
            <span>•</span>
            <span>{totalWeight.toFixed(2)} kg</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in group..."
              className="pl-10 pr-4 py-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-sm text-[var(--text)] focus:ring-2 focus:ring-[var(--primary)]/20 w-full sm:w-64"
            />
          </div>
          
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="pl-10 pr-4 py-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-sm text-[var(--text)] focus:ring-2 focus:ring-[var(--primary)]/20"
            />
          </div>

          <button
            onClick={() => exportToExcel(filteredPackages, groups, `${group.name}-filtered.xlsx`)}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-sm font-medium hover:bg-[var(--border)] transition-all text-[var(--text)]"
          >
            <Download className="w-4 h-4" />
            Export
          </button>

          <div className="flex items-center bg-[var(--bg)] border border-[var(--border)] rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={cn("p-2 rounded-lg transition-all", viewMode === 'grid' ? "bg-[var(--primary)] text-white" : "hover:bg-[var(--border)] text-[var(--text)]")}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn("p-2 rounded-lg transition-all", viewMode === 'list' ? "bg-[var(--primary)] text-white" : "hover:bg-[var(--border)] text-[var(--text)]")}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {filteredPackages.length > 0 ? (
        <div className={cn(
          "grid gap-6",
          viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
        )}>
          {filteredPackages.map(pkg => (
            <PackageCard key={pkg.id} pkg={pkg} viewMode={viewMode} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center">
          <p className="text-[var(--muted)]">No packages found matching your criteria.</p>
        </div>
      )}
    </main>
  );
}
