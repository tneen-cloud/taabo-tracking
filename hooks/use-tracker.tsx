'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './use-auth';

export interface ParcelDetail {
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

export interface TrackedPackage {
  id: string;
  trackingNumber: string;
  type: 'air' | 'sea';
  data?: ParcelDetail;
  loading: boolean;
  error?: string;
  note?: string;
  groupId?: string;
}

export interface Group {
  id: string;
  name: string;
}

interface TrackerContextType {
  /** Packages from DB (for Packages page, Groups, Export). Not fetched on Track tab. */
  packages: TrackedPackage[];
  /** Packages shown only on Track tab: one-time track this session, not fetched from DB. */
  trackSessionPackages: TrackedPackage[];
  groups: Group[];
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  trackPackage: (trackingNumber: string, type?: 'air' | 'sea', groupId?: string) => Promise<void>;
  handleTrackAll: (input: string) => Promise<void>;
  clearTrackSession: () => void;
  deletePackage: (id: string) => void;
  updatePackageGroup: (pkgId: string, groupId: string | undefined) => void;
  updatePackageNote: (pkgId: string, note: string) => void;
  addGroup: (name: string) => void;
  deleteGroup: (id: string) => void;
  /** Total weight of trackSessionPackages (for Track page header). */
  totalWeight: number;
  totalQty: number;
  /** Total weight of packages from DB (for Packages page etc). */
  packagesTotalWeight: number;
  refreshPackagesAndGroups: () => Promise<void>;
}

const TrackerContext = createContext<TrackerContextType | undefined>(undefined);

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  /** From DB – used on Packages page, Groups, Export. Fetched only when those pages load. */
  const [packages, setPackages] = useState<TrackedPackage[]>([]);
  /** Track tab only – one-time track this session, never fetched from DB. */
  const [trackSessionPackages, setTrackSessionPackages] = useState<TrackedPackage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const refreshPackagesAndGroups = useCallback(async () => {
    if (!user) {
      setPackages([]);
      setGroups([]);
      return;
    }
    try {
      const [pRes, gRes] = await Promise.all([
        fetch('/api/packages', { credentials: 'include' }),
        fetch('/api/groups', { credentials: 'include' }),
      ]);
      if (pRes.ok) {
        const pData = await pRes.json();
        setPackages(Array.isArray(pData.packages) ? pData.packages : []);
      }
      if (gRes.ok) {
        const gData = await gRes.json();
        setGroups(Array.isArray(gData.groups) ? gData.groups : []);
      }
    } catch {
      setPackages([]);
      setGroups([]);
    }
  }, [user]);

  /* Do NOT fetch on mount – Track page never fetches. Packages/Groups pages call refreshPackagesAndGroups when they mount. */
  useEffect(() => {
    if (authLoading && user) return;
    if (!user) {
      setPackages([]);
      setGroups([]);
    }
  }, [authLoading, user]);

  const trackPackage = useCallback(async (trackingNumber: string, type: 'air' | 'sea' = 'air', groupId?: string) => {
    const normalized = trackingNumber.trim();
    const existing = trackSessionPackages.find(p => p.trackingNumber.trim() === normalized);

    if (existing) {
      /* Update existing: re-fetch status, no duplicate. */
      setTrackSessionPackages(prev =>
        prev.map(p => (p.id === existing.id ? { ...p, loading: true, error: undefined } : p))
      );
      try {
        const res = await fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tracking: normalized, type }),
          credentials: 'include',
        });
        const result = await res.json();
        const detail = result.status === 'success' && result.data?.details?.length ? result.data.details[0] : null;
        const saveRes = await fetch('/api/packages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            trackingNumber: normalized,
            type,
            groupId: existing.groupId ?? groupId ?? null,
            note: existing.note,
            data: detail,
          }),
          credentials: 'include',
        });
        if (saveRes.ok) {
          const { package: saved } = await saveRes.json();
          setTrackSessionPackages(prev =>
            prev.map(p => (p.id === existing.id ? { ...saved, loading: false } : p))
          );
          return;
        }
        if (detail) {
          setTrackSessionPackages(prev =>
            prev.map(p =>
              p.id === existing.id ? { ...p, data: detail, loading: false, error: undefined } : p
            )
          );
        } else {
          setTrackSessionPackages(prev =>
            prev.map(p => (p.id === existing.id ? { ...p, error: 'Package not found', loading: false } : p))
          );
        }
      } catch {
        setTrackSessionPackages(prev =>
          prev.map(p => (p.id === existing.id ? { ...p, error: 'Failed to track', loading: false } : p))
        );
      }
      return;
    }

    const tempId = 'temp-' + Math.random().toString(36).slice(2);
    const newPkg: TrackedPackage = { id: tempId, trackingNumber: normalized, type, loading: true, groupId };
    setTrackSessionPackages(prev => [newPkg, ...prev]);

    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tracking: normalized, type }),
        credentials: 'include',
      });
      const result = await res.json();
      const detail = result.status === 'success' && result.data?.details?.length ? result.data.details[0] : null;

      const saveRes = await fetch('/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackingNumber: normalized,
          type,
          groupId: groupId || null,
          data: detail,
        }),
        credentials: 'include',
      });
      if (saveRes.ok) {
        const { package: saved } = await saveRes.json();
        setTrackSessionPackages(prev => prev.map(p => (p.id === tempId ? { ...saved, loading: false } : p)));
        return;
      }
      if (detail) {
        setTrackSessionPackages(prev => prev.map(p => (p.id === tempId ? { ...p, data: detail, loading: false } : p)));
      } else {
        setTrackSessionPackages(prev => prev.map(p => (p.id === tempId ? { ...p, error: 'Package not found', loading: false } : p)));
      }
    } catch {
      setTrackSessionPackages(prev => prev.map(p => (p.id === tempId ? { ...p, error: 'Failed to track', loading: false } : p)));
    }
  }, [trackSessionPackages]);

  const handleTrackAll = useCallback(async (input: string) => {
    if (!input.trim()) return;
    const numbers = input.split(/[\n,\s]+/).map(n => n.trim()).filter(Boolean);
    for (const num of numbers) {
      await trackPackage(num);
    }
  }, [trackPackage]);

  const deletePackage = useCallback(async (id: string) => {
    if (user && !id.startsWith('temp-')) {
      await fetch(`/api/packages/${id}`, { method: 'DELETE', credentials: 'include' });
    }
    setPackages(prev => prev.filter(p => p.id !== id));
    setTrackSessionPackages(prev => prev.filter(p => p.id !== id));
  }, [user]);

  const updatePackageGroup = useCallback(async (pkgId: string, groupId: string | undefined) => {
    if (user && !pkgId.startsWith('temp-')) {
      await fetch(`/api/packages/${pkgId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: groupId || null }),
        credentials: 'include',
      });
    }
    setPackages(prev => prev.map(p => p.id === pkgId ? { ...p, groupId } : p));
    setTrackSessionPackages(prev => prev.map(p => p.id === pkgId ? { ...p, groupId } : p));
  }, [user]);

  const updatePackageNote = useCallback(async (pkgId: string, note: string) => {
    if (user && !pkgId.startsWith('temp-')) {
      await fetch(`/api/packages/${pkgId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note }),
        credentials: 'include',
      });
    }
    setPackages(prev => prev.map(p => p.id === pkgId ? { ...p, note } : p));
    setTrackSessionPackages(prev => prev.map(p => p.id === pkgId ? { ...p, note } : p));
  }, [user]);

  const addGroup = useCallback(async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (user) {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
        credentials: 'include',
      });
      if (res.ok) {
        const { group } = await res.json();
        setGroups(prev => [...prev, group]);
        return;
      }
    }
    setGroups(prev => [...prev, { id: 'local-' + Math.random().toString(36).slice(2), name: trimmed }]);
  }, [user]);

  const clearTrackSession = useCallback(() => {
    setTrackSessionPackages([]);
  }, []);

  const deleteGroup = useCallback(async (id: string) => {
    if (user && !id.startsWith('local-')) {
      await fetch(`/api/groups/${id}`, { method: 'DELETE', credentials: 'include' });
    }
    setGroups(prev => prev.filter(g => g.id !== id));
    setPackages(prev => prev.map(p => p.groupId === id ? { ...p, groupId: undefined } : p));
    setTrackSessionPackages(prev => prev.map(p => p.groupId === id ? { ...p, groupId: undefined } : p));
  }, [user]);

  /** Weight for Track page (session-only list). */
  const totalWeight = trackSessionPackages.reduce((sum, p) => sum + (p.data?.weight || 0), 0);
  const totalQty = trackSessionPackages.reduce((sum, p) => sum + (p.data?.qty || 0), 0);
  /** Weight of packages from DB (for Packages page etc). */
  const packagesTotalWeight = packages.reduce((sum, p) => sum + (p.data?.weight || 0), 0);

  return (
    <TrackerContext.Provider value={{
      packages,
      trackSessionPackages,
      groups,
      viewMode,
      setViewMode,
      trackPackage,
      handleTrackAll,
      clearTrackSession,
      deletePackage,
      updatePackageGroup,
      updatePackageNote,
      addGroup,
      deleteGroup,
      totalWeight,
      totalQty,
      packagesTotalWeight,
      refreshPackagesAndGroups,
    }}>
      {children}
    </TrackerContext.Provider>
  );
}

export function useTracker() {
  const context = useContext(TrackerContext);
  if (context === undefined) {
    throw new Error('useTracker must be used within a TrackerProvider');
  }
  return context;
}
