import { Navigate, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion, useScroll, useSpring } from 'framer-motion';
import { lazy, useEffect } from 'react';
import { usePortfolioData } from './context/DataContext';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Education from './components/Education';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CustomSections from './components/CustomSections';
import Admin from './pages/Admin';
import Fundamentals from './components/Fundamentals';
import SceneMount from './components/3d/SceneMount';

const ParticleField = lazy(() => import('./components/3d/ParticleField'));

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function Portfolio() {
  return (
    <>
      <SceneMount scene={ParticleField} initialActive rootMargin="0px" className="field-mount" />
      <div className="grain" aria-hidden="true" />
      <main id="main-content">
        <Hero />
        <Fundamentals />
        <Projects />
        <Skills />
        <About />
        <Education />
        <CustomSections />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

function App() {
  const location = useLocation();
  const { loading } = usePortfolioData();
  const isAdmin = location.pathname.startsWith('/admin');

  if (loading) {
    return <div className="loader" role="status">Loading portfolio</div>;
  }

  return (
    <div className="app-shell">
      {!isAdmin && <a href="#main-content" className="skip-link">Skip to main content</a>}
      {!isAdmin && <ScrollProgress />}
      <Navbar />
      <ScrollToTop />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--surface-2)',
            color: 'var(--fg)',
            border: '1px solid var(--line-strong)',
            borderRadius: '6px',
            padding: '12px 16px',
            fontSize: '15px',
          },
          success: { iconTheme: { primary: 'var(--success)', secondary: 'var(--surface-2)' } },
          error: { iconTheme: { primary: 'var(--danger)', secondary: 'var(--surface-2)' } },
        }}
      />

      <Routes>
        <Route path="/" element={<Portfolio />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
