import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './lib/db';
import { BottomNav } from './components/ui';
import { QuotePopups } from './components/QuotePopups';
import { BrainBoost } from './components/BrainBoost';
import Today from './pages/Today';
import Snap from './pages/Snap';
import CalendarPage from './pages/Calendar';
import ProfilePage from './pages/Profile';
import Onboarding from './pages/Onboarding';

const Insights = lazy(() => import('./pages/Insights'));
const Targets = lazy(() => import('./pages/Targets'));
const Ideas = lazy(() => import('./pages/Ideas'));
const Budget = lazy(() => import('./pages/Budget'));

function Shell() {
  const profile = useLiveQuery(() => db.profile.get('me'), [], null);
  const loc = useLocation();
  if (profile === null) return null; // still loading
  if (!profile && loc.pathname !== '/welcome') return <Navigate to="/welcome" replace />;
  const hideNav = ['/welcome', '/snap'].includes(loc.pathname);
  return (
    <>
      <Suspense fallback={null}><Routes>
        <Route path="/" element={<Today />} />
        <Route path="/day/:date" element={<Today />} />
        <Route path="/snap" element={<Snap />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/ideas" element={<Ideas />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/targets" element={<Targets />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/welcome" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes></Suspense>
      {!hideNav && profile && <BottomNav />}
      <QuotePopups ready={!!profile && loc.pathname !== '/welcome'} />
      <BrainBoost ready={!!profile && !['/welcome', '/snap'].includes(loc.pathname)} />
    </>
  );
}

export default function App() {
  return <HashRouter><Shell /></HashRouter>;
}
