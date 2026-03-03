'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, Weight, Folder, Home, Download, Package, LogOut, LogIn, Menu, X } from 'lucide-react';
import { useTracker } from '@/hooks/use-tracker';
import { useAuth } from '@/hooks/use-auth';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { href: '/', label: 'Track', icon: Home, tab: null },
  { href: '/?tab=groups', label: 'Groups', icon: Folder, tab: 'groups' },
  { href: '/?tab=export', label: 'Export', icon: Download, tab: 'export' },
  { href: '/packages', label: 'Packages', icon: Package, tab: null },
] as const;

export default function Navbar() {
  const { user, logout } = useAuth();
  const { packages, totalWeight } = useTracker();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'track';
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [pathname, searchParams]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?search=${encodeURIComponent(searchQuery)}`);
      setMobileMenuOpen(false);
    }
  };

  const isActive = (item: (typeof navItems)[number]) => {
    if (item.href === '/packages') return pathname === '/packages';
    if (item.tab) return pathname === '/' && tab === item.tab;
    return pathname === '/' && tab !== 'groups' && tab !== 'export';
  };

  /* Show weight in header only on Track page (not Groups, Export, or Packages). */
  const showTrackWeight = pathname === '/' && tab !== 'groups' && tab !== 'export';

  return (
    <>
      <header
        className="sticky top-0 z-40 w-full bg-[var(--bg)]/95 border-b border-[var(--border)] backdrop-blur-md"
        style={{ paddingTop: 'var(--safe-top)' }}
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-3 h-14 md:h-16">
          {/* Logo - always visible */}
          <Link href="/" className="flex items-center gap-2 shrink-0 min-w-0" onClick={() => setMobileMenuOpen(false)}>
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center overflow-hidden relative shrink-0 bg-[var(--border)]/50">
              <Image
                src="/taabo-cargo-logo.png"
                alt="Taabo Cargo"
                width={40}
                height={40}
                className="object-contain w-full h-full"
              />
            </div>
            <div className="hidden sm:block min-w-0">
              <h1 className="font-bold text-base md:text-lg tracking-tight leading-none truncate">TAABO CARGO</h1>
              <p className="text-[10px] uppercase tracking-widest text-[var(--muted)] font-semibold">Global Logistics</p>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 bg-[var(--border)]/60 p-1 rounded-xl shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all min-w-[44px] justify-center',
                    isActive(item) ? 'bg-[var(--bg)] text-[var(--primary)] shadow-sm' : 'text-[var(--muted)] hover:text-[var(--text)]'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Search - desktop: flex-1; mobile: hidden when menu has search or show compact */}
          <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-md min-w-0">
            <div className="w-full relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracking, notes..."
                className="w-full pl-9 pr-4 py-2 bg-[var(--border)]/50 border-0 rounded-xl text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
              />
            </div>
          </form>

          {/* Right: weight only on Track page (desktop) + auth + mobile menu button */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0 ml-auto">
            {showTrackWeight && (
              <div className="hidden lg:flex items-center gap-2 text-sm font-medium text-[var(--muted)] px-2">
                <Weight className="w-4 h-4" />
                <span>{totalWeight.toFixed(2)} kg</span>
              </div>
            )}

            {user ? (
              <>
                <span className="hidden sm:inline text-sm text-[var(--muted)] truncate max-w-[140px] px-1" title={user.email}>{user.email}</span>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all min-h-[44px]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[var(--muted)] hover:bg-[var(--border)] hover:text-[var(--text)] transition-all min-h-[44px]"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}

            {/* Mobile: hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="md:hidden flex items-center justify-center w-12 h-12 -mr-2 rounded-xl text-[var(--text)] hover:bg-[var(--border)]/60 transition-colors touch-manipulation"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu overlay */}
      <div
        className={cn(
          'fixed inset-0 z-30 bg-black/20 backdrop-blur-sm md:hidden transition-opacity duration-200',
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        style={{ paddingTop: 'calc(56px + var(--safe-top))' }}
        aria-hidden={!mobileMenuOpen}
        onClick={() => setMobileMenuOpen(false)}
      />
      <aside
        className={cn(
          'fixed top-0 right-0 z-50 w-full max-w-sm h-full bg-[var(--bg)] border-l border-[var(--border)] shadow-xl md:hidden flex flex-col transition-transform duration-200 ease-out',
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        style={{ paddingTop: 'var(--safe-top)', paddingBottom: 'var(--safe-bottom)' }}
        aria-label="Main menu"
      >
        <div className="flex items-center justify-between h-14 px-4 border-b border-[var(--border)] shrink-0">
          <span className="font-semibold text-[var(--text)]">Menu</span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-lg hover:bg-[var(--border)] text-[var(--muted)]"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          {/* Search in drawer */}
          <form onSubmit={handleSearch} className="px-4 pb-4 sm:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracking, notes..."
                className="w-full pl-10 pr-4 py-3 bg-[var(--border)]/50 rounded-xl text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--primary)]/20"
              />
            </div>
          </form>

          <nav className="px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--text)] font-medium transition-colors min-h-[48px] touch-manipulation',
                    isActive(item) ? 'bg-[var(--primary)]/10 text-[var(--primary)]' : 'hover:bg-[var(--border)]/60'
                  )}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {showTrackWeight && (
            <>
              <div className="my-4 mx-4 h-px bg-[var(--border)]" />
              <div className="px-4 py-2 flex items-center gap-3 text-[var(--muted)]">
                <Weight className="w-5 h-5 shrink-0" />
                <span className="text-sm font-medium">Total weight (Track)</span>
                <span className="ml-auto font-mono text-[var(--text)]">{totalWeight.toFixed(2)} kg</span>
              </div>
            </>
          )}

          <div className="px-2 mt-2">
            {user ? (
              <>
                <div className="px-4 py-2 text-xs text-[var(--muted)] truncate">{user.email}</div>
                <button
                  type="button"
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-[var(--text)] font-medium hover:bg-[var(--border)]/60 min-h-[48px] touch-manipulation"
                >
                  <LogOut className="w-5 h-5 shrink-0" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--primary)] font-medium hover:bg-[var(--primary)]/10 min-h-[48px] touch-manipulation"
              >
                <LogIn className="w-5 h-5 shrink-0" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
