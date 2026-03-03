'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTracker } from '@/hooks/use-tracker';
import { Folder, Plus, X, Trash2, ChevronRight, Download, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { exportToExcel } from '@/lib/excel';

export default function GroupsPage() {
  const { groups, packages, addGroup, deleteGroup, refreshPackagesAndGroups } = useTracker();
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    refreshPackagesAndGroups();
  }, [refreshPackagesAndGroups]);
  const [newName, setNewName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleAdd = () => {
    if (newName.trim()) {
      addGroup(newName);
      setNewName('');
      setIsAdding(false);
    }
  };

  const filteredGroups = groups.filter(g => 
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Your Groups</h2>
          <p className="text-[var(--muted)]">Organize your shipments into categories.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter groups..."
              className="pl-10 pr-4 py-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-sm text-[var(--text)] focus:ring-2 focus:ring-[var(--primary)]/20"
            />
          </div>
          <button
            onClick={() => exportToExcel(packages, groups, 'all-groups.xlsx')}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-sm font-medium hover:bg-[var(--border)] transition-all text-[var(--text)]"
          >
            <Download className="w-4 h-4" />
            Export All
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--primary)] text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" />
            New Group
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {isAdding && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[var(--bg)] rounded-3xl border-2 border-dashed border-[var(--border)] p-6 flex flex-col items-center justify-center gap-4"
            >
              <Folder className="w-10 h-10 text-[var(--muted)]" />
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                placeholder="Enter group name..."
                className="w-full text-center bg-transparent border-none focus:ring-0 text-lg font-bold"
              />
              <div className="flex gap-2">
                <button onClick={() => setIsAdding(false)} className="px-4 py-1.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--text)]">Cancel</button>
                <button onClick={handleAdd} className="px-4 py-1.5 bg-[var(--primary)] text-white rounded-xl text-sm font-medium">Create</button>
              </div>
            </motion.div>
          )}

          {filteredGroups.map((group) => {
            const groupPkgs = packages.filter(p => p.groupId === group.id);
            const weight = groupPkgs.reduce((sum, p) => sum + (p.data?.weight || 0), 0);

            return (
              <motion.div
                key={group.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[var(--bg)] rounded-3xl border border-[var(--border)] p-6 hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-12 h-12 bg-[var(--primary)]/10 rounded-2xl flex items-center justify-center text-[var(--primary)]">
                    <Folder className="w-6 h-6" />
                  </div>
                  <button 
                    onClick={() => deleteGroup(group.id)}
                    className="p-2 text-[var(--muted)] hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <Link href={`/groups/${group.id}`} className="block">
                  <h3 className="text-xl font-bold mb-1 group-hover:text-[var(--primary)] transition-colors text-[var(--text)]">{group.name}</h3>
                  <div className="flex items-center gap-4 text-sm text-[var(--muted)]">
                    <span>{groupPkgs.length} Packages</span>
                    <span>•</span>
                    <span>{weight.toFixed(2)} kg</span>
                  </div>
                </Link>

                <div className="mt-6 pt-6 border-t border-[var(--border)] flex items-center justify-between">
                  <button 
                    onClick={() => exportToExcel(groupPkgs, groups, `${group.name}.xlsx`)}
                    className="text-xs font-bold text-[var(--muted)] hover:text-[var(--text)] flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    Export Group
                  </button>
                  <Link href={`/groups/${group.id}`} className="text-xs font-bold text-[var(--primary)] flex items-center gap-1">
                    View Details
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </main>
  );
}
