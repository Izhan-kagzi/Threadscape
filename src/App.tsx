import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AIAssistant } from './components/AIAssistant';
import { Footer } from './components/Footer';
import { ImageDetailModal } from './components/ImageDetailModal';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { PinterestImporter } from './components/PinterestImporter';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { SEOHead } from './components/SEOHead';
import { Sidebar } from './components/Sidebar';
import { ToastNotification } from './components/ToastNotification';
import { PixoraProvider } from './context/PixoraContext';
import { AboutPage } from './pages/AboutPage';
import { AIDiscoveryPage } from './pages/AIDiscoveryPage';
import { CollectionDetailPage } from './pages/CollectionDetailPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { ContactPage } from './pages/ContactPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { ImageDetailPage } from './pages/ImageDetailPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { SettingsPage } from './pages/SettingsPage';
import { WishlistPage } from './pages/WishlistPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF9] dark:bg-[#0A0A0B] text-[#141413] dark:text-[#F3F3F1] transition-colors">
      <ScrollToTop />
      <SEOHead />
      <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <Sidebar open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/ai-discovery" element={<AIDiscoveryPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/collections/:id" element={<CollectionDetailPage />} />
          <Route path="/image/:id" element={<ImageDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>

      <Footer />

      {/* Global overlays, loading screen & floating tools */}
      <LoadingScreen />
      <ImageDetailModal />
      <ScrollToTopButton />
      <AIAssistant />
      <PinterestImporter />
      <ToastNotification />
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PixoraProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </PixoraProvider>
    </MotionConfig>
  );
}
