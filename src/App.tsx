import { Component, lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';

// Route-level code splitting — each page becomes its own chunk.
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const WorkPage = lazy(() => import('./pages/WorkPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ResearchPage = lazy(() => import('./pages/ResearchPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const BenchmarksPage = lazy(() => import('./pages/BenchmarksPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// The homepage is a separate static document (index.html), so any in-app
// navigation to it has to be a full page load.
const HomeRedirect = () => {
  window.location.replace('/');
  return null;
};

const RouteFallback = () => (
  <div className="route-state" role="status">Loading…</div>
);

/**
 * After a redeploy, a cached shell can request old hashed chunks; the SPA
 * rewrite answers with index.html, the dynamic import throws, and without a
 * boundary the app white-screens. One automatic reload picks up the new build.
 */
class ChunkErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    const isStaleChunk = /dynamically imported module|module script failed|Loading chunk/i.test(
      error.message
    );
    if (isStaleChunk && !sessionStorage.getItem('chunk-reload')) {
      sessionStorage.setItem('chunk-reload', '1');
      window.location.reload();
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="route-state">
          <div className="label">
            Something broke loading this page
          </div>
          <button
            onClick={() => window.location.reload()}
            className="pill"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <ChunkErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/work" element={<WorkPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/research" element={<ResearchPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/benchmarks" element={<BenchmarksPage />} />
              {/* Legacy routes from the pre-studio site */}
              <Route path="/solutions" element={<Navigate to="/services" replace />} />
              <Route path="/calibration" element={<Navigate to="/services" replace />} />
              <Route path="/security" element={<Navigate to="/services" replace />} />
              <Route path="/foundry" element={<HomeRedirect />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ChunkErrorBoundary>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
