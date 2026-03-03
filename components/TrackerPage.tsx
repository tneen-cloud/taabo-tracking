'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useTracker } from '@/hooks/use-tracker';
import { Package, Search, Trash2, LayoutGrid, List, Weight, Calendar, Plane, Ship, CheckCircle2, Clock, AlertCircle, FolderPlus, Folder, StickyNote, Plus, X, ChevronDown, ChevronRight, Home, LayoutDashboard, Download, Share2, CheckSquare, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Types
interface ParcelDetail {
  RefNumber: string;
  RecipientName: string;
  Comment: string;
  weight: number;
  Status: string;
  ReceivedDate: string;
  FlightNumber: string;
  qty: number;
  EAT: string;
  SentFrom: string;
}

interface TrackingResponse {
  status: string;
  count: number;
  data: {
    type: 'air' | 'sea';
    details: ParcelDetail[];
  };
}

interface TrackedPackage {
  id: string;
  trackingNumber: string;
  type: 'air' | 'sea';
  data?: ParcelDetail;
  loading: boolean;
  error?: string;
  note?: string;
  groupId?: string;
}

interface Group {
  id: string;
  name: string;
}

// Sub-component for Package Card
function PackageCard({ 
  pkg, 
  viewMode, 
  groups, 
  onDelete, 
  onUpdateGroup, 
  onUpdateNote,
  editingNoteId,
  setEditingNoteId,
  tempNote,
  setTempNote
}: { 
  pkg: TrackedPackage; 
  viewMode: 'grid' | 'list'; 
  groups: Group[];
  onDelete: (id: string) => void;
  onUpdateGroup: (pkgId: string, groupId: string | undefined) => void;
  onUpdateNote: (pkgId: string, note: string) => void;
  editingNoteId: string | null;
  setEditingNoteId: (id: string | null) => void;
  tempNote: string;
  setTempNote: (note: string) => void;
}) {
  const statusColor = pkg.loading ? "bg-[var(--border)] animate-pulse" : pkg.error ? "bg-red-500" : pkg.data?.Status === 'Delivered' ? "bg-emerald-500" : "bg-[var(--primary)]";

  if (viewMode === 'list') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="bg-[var(--bg)] rounded-2xl border border-[var(--border)] overflow-hidden transition-all hover:shadow-sm group relative flex items-center min-h-[72px]"
      >
        <div className={cn("w-1.5 self-stretch shrink-0", statusColor)} />
        <div className="flex items-center gap-4 p-4 flex-1 min-w-0">
          <div className="w-10 h-10 bg-[var(--border)]/60 rounded-xl flex items-center justify-center shrink-0">
            {pkg.type === 'air' ? <Plane className="w-5 h-5 text-[var(--muted)]" /> : <Ship className="w-5 h-5 text-[var(--muted)]" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-mono text-[var(--muted)] truncate">{pkg.trackingNumber}</p>
            <p className="font-semibold text-sm truncate">
              {pkg.loading ? "Loading..." : pkg.data?.RecipientName || "Unknown"}
            </p>
          </div>
          {!pkg.loading && !pkg.error && (
            <div className="hidden sm:flex items-center gap-3 shrink-0">
              <span className="text-xs font-mono font-medium text-[var(--text)]">{pkg.data?.weight} kg</span>
              <span className={cn(
                "text-xs font-medium px-2 py-0.5 rounded-full",
                pkg.data?.Status === 'Delivered' ? "bg-emerald-50 text-emerald-700" : "bg-[var(--primary)]/10 text-[var(--primary)]"
              )}>
                {pkg.data?.Status}
              </span>
            </div>
          )}
          {pkg.error && (
            <span className="text-xs text-red-500 shrink-0 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {pkg.error}
            </span>
          )}
          {pkg.note && (
            <p className="hidden md:block text-xs text-[var(--muted)] truncate max-w-[120px] italic shrink-0" title={pkg.note}>
              {pkg.note}
            </p>
          )}
          <div className="flex items-center gap-1 shrink-0">
            <select
              value={pkg.groupId || 'ungrouped'}
              onChange={(e) => onUpdateGroup(pkg.id, e.target.value === 'ungrouped' ? undefined : e.target.value)}
              className="text-[10px] bg-[var(--border)]/60 border-none rounded-lg py-1.5 px-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <option value="ungrouped">Move to...</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
              {pkg.groupId && <option value="ungrouped">General</option>}
            </select>
            <button 
              onClick={() => onDelete(pkg.id)}
              className="p-2 text-[var(--muted)] hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-[var(--bg)] rounded-3xl border border-[var(--border)] overflow-hidden transition-all hover:shadow-md group relative"
    >
      <div className={cn("w-full h-1.5", statusColor)} />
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
              onChange={(e) => onUpdateGroup(pkg.id, e.target.value === 'ungrouped' ? undefined : e.target.value)}
              className="text-[10px] bg-[var(--border)]/60 border-none rounded-lg py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <option value="ungrouped">Move to...</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
              {pkg.groupId && <option value="ungrouped">General</option>}
            </select>
            <button 
              onClick={() => onDelete(pkg.id)}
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

            <div className="pt-4 border-t border-[var(--border)]">
              {editingNoteId === pkg.id ? (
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
                      onClick={() => setEditingNoteId(null)}
                      className="text-[10px] font-bold text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={() => onUpdateNote(pkg.id, tempNote)}
                      className="text-[10px] font-bold text-[var(--primary)] hover:opacity-90"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              ) : (
                <div 
                  onClick={() => {
                    setEditingNoteId(pkg.id);
                    setTempNote(pkg.note || '');
                  }}
                  className="group/note cursor-pointer"
                >
                  {pkg.note ? (
                    <div className="flex items-start gap-2 bg-amber-50/50 p-3 rounded-xl border border-amber-100/50">
                      <StickyNote className="w-3 h-3 text-amber-500 mt-0.5 shrink-0" />
                      <p className="text-xs text-amber-900/70 line-clamp-2 italic">{pkg.note}</p>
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

export default function TrackerPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: 'track' | 'groups' | 'export' = (tabParam === 'export' || tabParam === 'groups') ? tabParam : 'track';
  const searchQuery = searchParams.get('search') || '';

  const {
    packages,
    trackSessionPackages,
    groups,
    viewMode,
    setViewMode,
    trackPackage,
    deletePackage,
    updatePackageGroup,
    updatePackageNote,
    addGroup,
    deleteGroup,
    totalWeight,
    totalQty,
    refreshPackagesAndGroups,
    clearTrackSession,
  } = useTracker();

  /* When user switches to Groups or Export, fetch from DB (Track tab never fetches). */
  useEffect(() => {
    if (activeTab === 'groups' || activeTab === 'export') {
      refreshPackagesAndGroups();
    }
  }, [activeTab, refreshPackagesAndGroups]);

  const goToTab = (tab: 'track' | 'groups' | 'export') => {
    setSelectedGroupId(null);
    router.replace(tab === 'track' ? '/' : `/?tab=${tab}`);
  };

  const [input, setInput] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedForExport, setSelectedForExport] = useState<string[]>([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [tempNote, setTempNote] = useState('');

  const handleTrackAll = async () => {
    if (!input.trim()) return;
    const numbers = input.split(/[\n,\s]+/).filter(n => n.trim().length > 0);
    for (const num of numbers) {
      if (!trackSessionPackages.some(p => p.trackingNumber === num)) {
        await trackPackage(num);
      }
    }
    setInput('');
  };

  const handleAddGroup = () => {
    if (!newGroupName.trim()) return;
    addGroup(newGroupName.trim());
    setNewGroupName('');
    setIsAddingGroup(false);
  };

  const handleUpdatePackageNote = (pkgId: string, note: string) => {
    updatePackageNote(pkgId, note);
    setEditingNoteId(null);
  };

  /* On Track tab use session-only list (not from DB); on Groups/Export use packages from DB. */
  const listForTrackTab = trackSessionPackages;
  const filteredPackages = (activeTab === 'track' ? listForTrackTab : packages).filter(p => {
    const query = searchQuery.toLowerCase();
    return (
      p.trackingNumber.toLowerCase().includes(query) ||
      p.data?.RecipientName?.toLowerCase().includes(query) ||
      p.note?.toLowerCase().includes(query)
    );
  });

  const filteredGroups = groups.filter(g => 
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const downloadCsv = () => {
    const selectedPackages = packages.filter(p => selectedForExport.includes(p.id));
    if (selectedPackages.length === 0) return;

    const headers = ['Tracking Number', 'Recipient', 'Status', 'Weight', 'Type', 'Note', 'Group'];
    const rows = selectedPackages.map(p => [
      p.trackingNumber,
      p.data?.RecipientName || 'N/A',
      p.data?.Status || 'N/A',
      p.data?.weight || 0,
      p.type,
      p.note || '',
      groups.find(g => g.id === p.groupId)?.name || 'General'
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `taabo_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleExportPackage = (id: string) => {
    setSelectedForExport(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleExportGroup = (groupId: string | 'ungrouped') => {
    const groupPkgIds = packages
      .filter(p => groupId === 'ungrouped' ? !p.groupId : p.groupId === groupId)
      .map(p => p.id);
    
    const allSelected = groupPkgIds.every(id => selectedForExport.includes(id));
    
    if (allSelected) {
      setSelectedForExport(prev => prev.filter(id => !groupPkgIds.includes(id)));
    } else {
      setSelectedForExport(prev => Array.from(new Set([...prev, ...groupPkgIds])));
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <main className="max-w-7xl mx-auto px-4 py-6 md:py-8 pb-[calc(5.5rem+var(--safe-bottom))] md:pb-8">
        {activeTab === 'track' ? (
          <div className="space-y-12">
            {/* Big Input Section */}
            <section className="max-w-3xl mx-auto">
              <div className="bg-[var(--bg)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
                <div className="relative">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Paste tracking numbers here..."
                    className="w-full h-32 p-4 bg-[var(--border)]/50 rounded-2xl border-none focus:ring-2 focus:ring-[var(--primary)]/20 resize-none font-mono text-sm text-[var(--text)]"
                  />
                  <div className="absolute bottom-4 right-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        clearTrackSession();
                        setInput('');
                        if (searchQuery) router.replace(activeTab === 'track' ? '/' : `/?tab=${activeTab}`);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-[var(--border)]/80 text-[var(--text)] rounded-xl text-sm font-medium hover:bg-[var(--border)] transition-all"
                      title="Clear entire Track page (session list and input). Does not delete packages from database."
                    >
                      Clear
                    </button>
                    <button
                      onClick={handleTrackAll}
                      disabled={!input.trim()}
                      className="flex items-center gap-2 px-6 py-2 bg-[var(--primary)] text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50"
                    >
                      <Search className="w-4 h-4" />
                      Track
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* All Packages List */}
            <section id="tracked-items">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <h3 className="text-xl font-bold">All Shipments</h3>
                  <button 
                    onClick={() => goToTab('export')}
                    className="flex items-center gap-2 px-3 py-1.5 bg-[var(--border)]/60 rounded-lg text-xs font-bold hover:bg-[var(--border)] transition-colors text-[var(--text)]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export
                  </button>
                </div>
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

              {filteredPackages.length === 0 ? (
                <div className="text-center py-12 bg-[var(--bg)] rounded-3xl border border-dashed border-[var(--border)]">
                  <p className="text-[var(--muted)]">No packages found matching your search.</p>
                </div>
              ) : (
                <div className={cn(
                  "grid gap-6",
                  viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
                )}>
                  <AnimatePresence mode="popLayout">
                    {filteredPackages.map((pkg) => (
                      <PackageCard 
                        key={pkg.id} 
                        pkg={pkg} 
                        viewMode={viewMode} 
                        groups={groups}
                        onDelete={deletePackage}
                        onUpdateGroup={updatePackageGroup}
                        onUpdateNote={handleUpdatePackageNote}
                        editingNoteId={editingNoteId}
                        setEditingNoteId={setEditingNoteId}
                        tempNote={tempNote}
                        setTempNote={setTempNote}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>
          </div>
        ) : activeTab === 'groups' ? (
          <div className="space-y-8">
            {selectedGroupId ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => setSelectedGroupId(null)}
                    className="flex items-center gap-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4 rotate-180" />
                    Back to Groups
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

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-[var(--primary)] rounded-2xl flex items-center justify-center text-white">
                    <Folder className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{groups.find(g => g.id === selectedGroupId)?.name || 'General'}</h2>
                    <div className="flex items-center gap-3">
                      <p className="text-sm text-[var(--muted)]">
                        {packages.filter(p => p.groupId === selectedGroupId).length} Shipments in this group
                      </p>
                      <button 
                        onClick={() => goToTab('export')}
                        className="text-xs font-bold text-[var(--primary)] hover:underline"
                      >
                        Export this group
                      </button>
                    </div>
                  </div>
                </div>

                <div className={cn(
                  "grid gap-6",
                  viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
                )}>
                  <AnimatePresence mode="popLayout">
                    {filteredPackages
                      .filter(p => selectedGroupId === 'ungrouped' ? !p.groupId : p.groupId === selectedGroupId)
                      .map((pkg) => (
                        <PackageCard 
                          key={pkg.id} 
                          pkg={pkg} 
                          viewMode={viewMode} 
                          groups={groups}
                          onDelete={deletePackage}
                          onUpdateGroup={updatePackageGroup}
                          onUpdateNote={handleUpdatePackageNote}
                          editingNoteId={editingNoteId}
                          setEditingNoteId={setEditingNoteId}
                          tempNote={tempNote}
                          setTempNote={setTempNote}
                        />
                      ))}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold">Your Groups</h2>
                    <button 
                      onClick={() => goToTab('export')}
                      className="flex items-center gap-2 px-3 py-1.5 bg-[var(--border)]/60 rounded-lg text-xs font-bold hover:bg-[var(--border)] transition-colors text-[var(--text)]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export
                    </button>
                  </div>
                  {isAddingGroup ? (
                    <div className="flex items-center gap-2 bg-[var(--bg)] border border-[var(--border)] p-1 rounded-xl shadow-sm">
                      <input
                        autoFocus
                        type="text"
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddGroup()}
                        placeholder="Group name..."
                        className="text-sm px-3 py-1.5 border-none focus:ring-0 w-32"
                      />
                      <button onClick={handleAddGroup} className="p-1.5 bg-[var(--primary)] text-white rounded-lg hover:opacity-90">
                        <Plus className="w-4 h-4" />
                      </button>
                      <button onClick={() => setIsAddingGroup(false)} className="p-1.5 hover:bg-[var(--border)] rounded-lg text-[var(--text)]">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsAddingGroup(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-[var(--primary)] text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all"
                    >
                      <FolderPlus className="w-4 h-4" />
                      New Group
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* General Group Card */}
                  <motion.div
                    whileHover={{ y: -4 }}
                    onClick={() => setSelectedGroupId('ungrouped')}
                    className="bg-[var(--bg)] p-6 rounded-3xl border border-[var(--border)] cursor-pointer hover:shadow-lg transition-all group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-[var(--border)]/60 rounded-2xl flex items-center justify-center text-[var(--muted)] group-hover:text-[var(--text)] transition-colors">
                        <Folder className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-mono bg-[var(--border)]/60 px-2 py-1 rounded-full text-[var(--muted)]">
                        {packages.filter(p => !p.groupId).length} items
                      </span>
                    </div>
                    <h3 className="font-bold text-lg">General</h3>
                    <p className="text-sm text-[var(--muted)]">Ungrouped shipments</p>
                  </motion.div>

                  {/* Custom Groups */}
                  {filteredGroups.map(group => (
                    <motion.div
                      key={group.id}
                      whileHover={{ y: -4 }}
                      onClick={() => setSelectedGroupId(group.id)}
                      className="bg-[var(--bg)] p-6 rounded-3xl border border-[var(--border)] cursor-pointer hover:shadow-lg transition-all group relative"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-[var(--primary)]/10 rounded-2xl flex items-center justify-center text-[var(--primary)] group-hover:bg-[var(--primary)] group-hover:text-white transition-all">
                          <Folder className="w-6 h-6" />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono bg-[var(--border)]/60 px-2 py-1 rounded-full text-[var(--muted)]">
                            {packages.filter(p => p.groupId === group.id).length} items
                          </span>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteGroup(group.id);
                            }}
                            className="p-1.5 text-[var(--muted)] hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-bold text-lg">{group.name}</h3>
                      <p className="text-sm text-[var(--muted)]">Custom group</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Export Shipments</h2>
                <p className="text-sm text-[var(--muted)]">Select the packages or groups you want to export to CSV.</p>
              </div>
              <button
                onClick={downloadCsv}
                disabled={selectedForExport.length === 0}
                className="flex items-center gap-2 px-6 py-3 bg-[var(--primary)] text-white rounded-2xl font-bold hover:opacity-90 transition-all disabled:opacity-30"
              >
                <Download className="w-5 h-5" />
                Download CSV ({selectedForExport.length})
              </button>
            </div>

            <div className="space-y-8">
              {[...groups, { id: 'ungrouped', name: 'General' }].map(group => {
                const groupPkgIds = packages
                  .filter(p => group.id === 'ungrouped' ? !p.groupId : p.groupId === group.id)
                  .map(p => p.id);
                
                if (groupPkgIds.length === 0) return null;

                const allSelected = groupPkgIds.every(id => selectedForExport.includes(id));
                const someSelected = groupPkgIds.some(id => selectedForExport.includes(id)) && !allSelected;

                return (
                  <div key={group.id} className="bg-[var(--bg)] rounded-3xl border border-[var(--border)] overflow-hidden">
                    <div 
                      onClick={() => toggleExportGroup(group.id)}
                      className="p-6 border-b border-[var(--border)] flex items-center justify-between cursor-pointer hover:bg-[var(--border)]/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                          allSelected ? "bg-[var(--primary)] border-[var(--primary)] text-white" : someSelected ? "bg-[var(--primary)]/10 border-[var(--primary)]/30 text-[var(--text)]" : "border-[var(--border)]"
                        )}>
                          {allSelected ? <CheckSquare className="w-4 h-4" /> : someSelected ? <div className="w-2 h-0.5 bg-[var(--text)]" /> : null}
                        </div>
                        <div className="flex items-center gap-2">
                          <Folder className={cn("w-5 h-5", group.id === 'ungrouped' ? "text-[var(--muted)]" : "text-[var(--primary)]")} />
                          <h4 className="font-bold">{group.name}</h4>
                          <span className="text-xs text-[var(--muted)]">({groupPkgIds.length} items)</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {packages
                        .filter(p => group.id === 'ungrouped' ? !p.groupId : p.groupId === group.id)
                        .map(pkg => (
                          <div 
                            key={pkg.id}
                            onClick={() => toggleExportPackage(pkg.id)}
                            className={cn(
                              "flex items-center gap-3 p-4 rounded-2xl border transition-all cursor-pointer",
                              selectedForExport.includes(pkg.id) ? "bg-[var(--border)]/60 border-[var(--border)]" : "border-[var(--border)] hover:border-[var(--primary)]/40"
                            )}
                          >
                            <div className={cn(
                              "w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0",
                              selectedForExport.includes(pkg.id) ? "bg-[var(--primary)] border-[var(--primary)] text-white" : "border-[var(--border)]"
                            )}>
                              {selectedForExport.includes(pkg.id) && <CheckSquare className="w-3 h-3" />}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-mono text-[var(--muted)] truncate">{pkg.trackingNumber}</p>
                              <p className="text-sm font-bold truncate">{pkg.data?.RecipientName || 'Unknown'}</p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation for Mobile - safe area aware */}
      <nav
        className="fixed bottom-0 left-0 right-0 md:hidden z-40 bg-[var(--bg)]/95 border-t border-[var(--border)] backdrop-blur-lg flex items-center justify-around px-2 pt-2 pb-[max(0.75rem,var(--safe-bottom))]"
        style={{ paddingBottom: 'max(12px, var(--safe-bottom))' }}
        role="navigation"
        aria-label="Main navigation"
      >
        <button
          type="button"
          onClick={() => { goToTab('track'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className={cn(
            'flex flex-col items-center gap-1 py-2 px-3 min-w-[64px] min-h-[48px] justify-center rounded-xl transition-colors touch-manipulation',
            activeTab === 'track' ? 'text-[var(--primary)] bg-[var(--primary)]/10' : 'text-[var(--muted)] active:bg-[var(--border)]/50'
          )}
        >
          <Home className="w-5 h-5 shrink-0" />
          <span className="text-[10px] font-semibold uppercase tracking-tight">Track</span>
        </button>
        <button
          type="button"
          onClick={() => goToTab('groups')}
          className={cn(
            'flex flex-col items-center gap-1 py-2 px-3 min-w-[64px] min-h-[48px] justify-center rounded-xl transition-colors touch-manipulation',
            activeTab === 'groups' ? 'text-[var(--primary)] bg-[var(--primary)]/10' : 'text-[var(--muted)] active:bg-[var(--border)]/50'
          )}
        >
          <Folder className="w-5 h-5 shrink-0" />
          <span className="text-[10px] font-semibold uppercase tracking-tight">Groups</span>
        </button>
        <button
          type="button"
          onClick={() => goToTab('export')}
          className={cn(
            'flex flex-col items-center gap-1 py-2 px-3 min-w-[64px] min-h-[48px] justify-center rounded-xl transition-colors touch-manipulation',
            activeTab === 'export' ? 'text-[var(--primary)] bg-[var(--primary)]/10' : 'text-[var(--muted)] active:bg-[var(--border)]/50'
          )}
        >
          <Download className="w-5 h-5 shrink-0" />
          <span className="text-[10px] font-semibold uppercase tracking-tight">Export</span>
        </button>
        <Link
          href="/packages"
          className={cn(
            'flex flex-col items-center gap-1 py-2 px-3 min-w-[64px] min-h-[48px] justify-center rounded-xl transition-colors touch-manipulation',
            pathname === '/packages' ? 'text-[var(--primary)] bg-[var(--primary)]/10' : 'text-[var(--muted)] active:bg-[var(--border)]/50'
          )}
        >
          <Package className="w-5 h-5 shrink-0" />
          <span className="text-[10px] font-semibold uppercase tracking-tight">Packages</span>
        </Link>
      </nav>

    </div>
  );
}
