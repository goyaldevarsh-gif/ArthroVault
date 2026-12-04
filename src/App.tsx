import AiAssistant from './pages/Ai/AiAssistant';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { useTheme } from './hooks/useTheme';
import Splash from './pages/Splash/Splash';
import Onboarding from './pages/Onboarding/Onboarding';
import Home from './pages/Home/Home';
import { isOnboarded } from './utils/onboarding';
import { ErrorBoundary } from './components/common/ErrorBoundary';

const Pillar = lazy(() => import('./pages/Pillar/Pillar'));
const PillarChapter = lazy(() => import('./pages/Pillar/PillarChapter'));
const TopicOverview = lazy(() => import('./pages/Topic/TopicOverview'));
const SectionReader = lazy(() => import('./pages/Topic/SectionReader'));
const Quick = lazy(() => import('./pages/Quick/Quick'));
const OtCards = lazy(() => import('./pages/Ot/OtCards'));
const Cases = lazy(() => import('./pages/Cases/Cases'));
const SelfTest = lazy(() => import('./pages/Test/SelfTest'));
const SearchPage = lazy(() => import('./pages/Search/SearchPage'));
const Classifications = lazy(() => import('./pages/Classifications/Classifications'));
const ClassificationDetail = lazy(() => import('./pages/Classifications/ClassificationDetail'));
const Papers = lazy(() => import('./pages/Papers/Papers'));
const PaperDetail = lazy(() => import('./pages/Papers/PaperDetail'));
const Library = lazy(() => import('./pages/Library/Library'));
const LibraryDetail = lazy(() => import('./pages/Library/LibraryDetail'));
const Atlas = lazy(() => import('./pages/Atlas/Atlas'));
const Bookmarks = lazy(() => import('./pages/Bookmarks/Bookmarks'));
const Notes = lazy(() => import('./pages/Notes/Notes'));
const NoteEditor = lazy(() => import('./pages/Notes/NoteEditor'));
const More = lazy(() => import('./pages/Settings/More'));
const Settings = lazy(() => import('./pages/Settings/Settings'));
const About = lazy(() => import('./pages/Settings/About'));
const AllTopics = lazy(() => import('./pages/Category/AllTopics'));
const NotFound = lazy(() => import('./pages/Settings/NotFound'));

const SPLASH_MS = 1100;

export default function App() {
  useTheme();
  const loc = useLocation();
  // Splash shows once per app launch (not on in-app navigation).
  const [splash, setSplash] = useState(() => {
    try {
      return sessionStorage.getItem('av-splashed') !== '1';
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (!splash) return;
    const t = setTimeout(() => {
      setSplash(false);
      try {
        sessionStorage.setItem('av-splashed', '1');
      } catch {
        /* ignore */
      }
    }, SPLASH_MS);
    return () => clearTimeout(t);
  }, [splash]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  if (splash) return <Splash />;
  if (!isOnboarded() && loc.pathname !== '/onboarding') return <Navigate to="/onboarding" replace />;

  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route
          path="*"
          element={
            <AppShell>
              <Suspense fallback={<Loading />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/p/:pillarId" element={<Pillar />} />
                  <Route path="/p/:pillarId/:chapterId" element={<PillarChapter />} />
                  <Route path="/c/*" element={<Navigate to="/" replace />} />
                  <Route path="/topics" element={<AllTopics />} />
                  <Route path="/t/:topicId" element={<TopicOverview />} />
                  <Route path="/t/:topicId/:sectionId" element={<SectionReader />} />
                  <Route path="/quick/:id" element={<Quick />} />
                  <Route path="/ot" element={<OtCards />} />
                  <Route path="/ot/:id" element={<OtCards />} />
                  <Route path="/cases" element={<Cases />} />
                  <Route path="/cases/:id" element={<Cases />} />
                  <Route path="/test" element={<SelfTest />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/classifications" element={<Classifications />} />
                  <Route path="/classifications/:id" element={<ClassificationDetail />} />
                  <Route path="/papers" element={<Papers />} />
                  <Route path="/papers/:id" element={<PaperDetail />} />
                  <Route path="/guidelines" element={<Navigate to="/papers?tab=guidelines" replace />} />
                  <Route path="/library/:kind" element={<Library />} />
                  <Route path="/library/:kind/:id" element={<LibraryDetail />} />
                  <Route path="/atlas" element={<Atlas />} />
                  <Route path="/saved" element={<Bookmarks />} />
                  <Route path="/notes" element={<Notes />} />
                  <Route path="/notes/:id" element={<NoteEditor />} />
                  <Route path="/ask" element={<AiAssistant />} />
                  <Route path="/more" element={<More />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/about" element={<About />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </AppShell>
          }
        />
      </Routes>
    </ErrorBoundary>
  );
}

function Loading() {
  return (
    <div className="flex h-[60vh] items-center justify-center" role="status" aria-label="Loading">
      <div className="h-1 w-32 overflow-hidden rounded-full bg-teal-light">
        <div className="av-loading-bar h-full w-1/2 rounded-full bg-teal" />
      </div>
    </div>
  );
}
