import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { PhotoboothProvider } from './context/PhotoboothContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import PrivacyModal from './components/PrivacyModal';
import { FloatingDoodles } from './components/Doodles';
import LandingPage from './pages/LandingPage';
import SelectLayoutPage from './pages/SelectLayoutPage';
import CameraSessionPage from './pages/CameraSessionPage';
import PhotoEditorPage from './pages/PhotoEditorPage';
import ResultPage from './pages/ResultPage';
import GalleryPage from './pages/GalleryPage';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/layout" element={<SelectLayoutPage />} />
        <Route path="/camera" element={<CameraSessionPage />} />
        <Route path="/editor" element={<PhotoEditorPage />} />
        <Route path="/result" element={<ResultPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <PhotoboothProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <div className="relative flex min-h-screen flex-col bg-[#FFF8F3] dark:bg-[#231B22] bg-scrapbook-dots transition-colors duration-300">
          <FloatingDoodles />
          <Navbar />
          <main className="flex-1">
            <AnimatedRoutes />
          </main>
          <Footer />
          <ToastContainer />
          <PrivacyModal />
        </div>
      </BrowserRouter>
    </PhotoboothProvider>
  );
}
