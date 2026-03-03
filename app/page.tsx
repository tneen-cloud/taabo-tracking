import { Suspense } from 'react';
import TrackerPage from '@/components/TrackerPage';

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
      <TrackerPage />
    </Suspense>
  );
}
