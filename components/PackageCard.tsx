'use client';

import React, { useState } from 'react';
import { Plane, Ship, CheckCircle2, Clock, Trash2, Calendar, AlertCircle, StickyNote, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { TrackedPackage, useTracker } from '@/hooks/use-tracker';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PackageCardProps {
  pkg: TrackedPackage;
  viewMode: 'grid' | 'list';
}

export default function PackageCard({ pkg, viewMode }: PackageCardProps) {
  const { deletePackage, updatePackageGroup, updatePackageNote, groups } = useTracker();
  const [editingNote, setEditingNote] = useState(false);
  const [tempNote, setTempNote] = useState(pkg.note || '');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "bg-[var(--bg)] rounded-3xl border border-[var(--border)] overflow-hidden transition-all hover:shadow-md group relative",
        viewMode === 'list' && "flex items-center"
      )}
    >
      {/* Status Bar */}
      <div className={cn(
        "w-full h-1.5",
        pkg.loading ? "bg-[var(--border)] animate-pulse" : 
        pkg.error ? "bg-red-500" :
        pkg.data?.Status === 'Delivered' ? "bg-emerald-500" : "bg-[var(--primary)]"
      )} />

      <div className="p-6 flex-1">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--border)]/60 rounded-xl flex items-center justify-center">
              {pkg.type === 'air' ? <Plane className="w-5 h-5" /> : <Ship className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-xs font-mono text-[var(--muted)] uppercase tracking-wider">Ref: {pkg.trackingNumber}</p>
              <h4 className="font-bold truncate max-w-[150px]">
                {pkg.loading ? "Loading..." : pkg.data?.RecipientName || "Unknown Recipient"}
              </h4>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <select
              value={pkg.groupId || 'ungrouped'}
              onChange={(e) => updatePackageGroup(pkg.id, e.target.value === 'ungrouped' ? undefined : e.target.value)}
              className="text-[10px] bg-[var(--border)]/60 border-none rounded-lg py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <option value="ungrouped">Move to...</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
              {pkg.groupId && <option value="ungrouped">General</option>}
            </select>
            <button 
              onClick={() => deletePackage(pkg.id)}
              className="p-2 text-[var(--muted)] hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {pkg.loading ? (
          <div className="space-y-3">
            <div className="h-4 bg-[var(--border)] rounded-full w-3/4 animate-pulse" />
            <div className="h-4 bg-[var(--border)] rounded-full w-1/2 animate-pulse" />
          </div>
        ) : pkg.error ? (
          <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-3 rounded-xl">
            <AlertCircle className="w-4 h-4" />
            <span>{pkg.error}</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[var(--border)]/60 p-3 rounded-2xl">
                <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-bold mb-1">Weight</p>
                <p className="font-mono font-bold">{pkg.data?.weight} kg</p>
              </div>
              <div className="bg-[var(--border)]/60 p-3 rounded-2xl">
                <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-bold mb-1">Status</p>
                <div className="flex items-center gap-1.5">
                  {pkg.data?.Status === 'Delivered' ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Clock className="w-3 h-3 text-[var(--primary)]" />
                  )}
                  <p className="font-bold text-sm">{pkg.data?.Status}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[var(--muted)]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Received</span>
                </div>
                <span className="font-medium">{pkg.data?.ReceivedDate ? format(new Date(pkg.data.ReceivedDate), 'MMM dd, yyyy') : 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between text-[var(--muted)]">
                <div className="flex items-center gap-2">
                  <Plane className="w-4 h-4" />
                  <span>Flight/Voyage</span>
                </div>
                <span className="font-medium">{pkg.data?.FlightNumber || 'N/A'}</span>
              </div>
            </div>

            {/* Notes Section */}
            <div className="pt-4 border-t border-[var(--border)]">
              {editingNote ? (
                <div className="space-y-2">
                  <textarea
                    autoFocus
                    value={tempNote}
                    onChange={(e) => setTempNote(e.target.value)}
                    placeholder="Add a note..."
                    className="w-full text-xs p-3 bg-[var(--border)]/50 rounded-xl border-none focus:ring-1 focus:ring-[var(--primary)]/20 resize-none h-20 text-[var(--text)]"
                  />
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => setEditingNote(false)}
                      className="text-[10px] font-bold text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={() => {
                        updatePackageNote(pkg.id, tempNote);
                        setEditingNote(false);
                      }}
                      className="text-[10px] font-bold text-[var(--primary)] hover:opacity-90"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              ) : (
                <div 
                  onClick={() => {
                    setEditingNote(true);
                    setTempNote(pkg.note || '');
                  }}
                  className="group/note cursor-pointer"
                >
                  {pkg.note ? (
                    <div className="flex items-start gap-2 bg-[var(--accent)]/15 p-3 rounded-xl border border-[var(--accent)]/30">
                      <StickyNote className="w-3 h-3 text-[var(--accent)] mt-0.5 shrink-0" />
                      <p className="text-xs text-[var(--text)]/90 line-clamp-2 italic">{pkg.note}</p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-[var(--muted)] hover:text-[var(--text)] transition-colors">
                      <Plus className="w-3 h-3" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Add Note</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
