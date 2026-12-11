import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import Layout from './Components/Layout';
import LoadingScreen from './Components/LoadingScreen';
import Navbar from './Components/Navbar';

function App() {
  const [isDarkHeader, setIsDarkHeader] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const navigateRef = useRef(null);

  const [videoProgress, setVideoProgress] = useState({
    hero: 0,
    services: 0,
    club: 0,
  });
  const [videoLoaded, setVideoLoaded] = useState({
    hero: false,
    services: false,
    club: false,
  });

  const handleVideoProgress = useCallback((key, progress) => {
    setVideoProgress((prev) => {
      if (prev[key] === progress) return prev;
      return { ...prev, [key]: progress };
    });
  }, []);

  const handleVideoLoaded = useCallback((key) => {
    setVideoLoaded((prev) => {
      if (prev[key]) return prev;
      return { ...prev, [key]: true };
    });
  }, []);

  const allVideosLoaded = videoLoaded.hero && videoLoaded.services && videoLoaded.club;
  const totalProgress = ((videoProgress.hero + videoProgress.services + videoProgress.club) / 3) * 100;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleNavigate = useCallback((sectionIndex) => {
    navigateRef.current?.(sectionIndex);
  }, []);

  return (
    <div className="h-viewport flex w-full flex-col overflow-hidden bg-[#FAF9F6] text-[#141414]">
      <LoadingScreen progress={totalProgress} isLoaded={allVideosLoaded} />
      {allVideosLoaded && (
        <Navbar
          isDark={isDarkHeader}
          activeSection={activeSection}
          onNavigate={handleNavigate}
        />
      )}
      <Layout
        isReady={allVideosLoaded}
        navigateRef={navigateRef}
        onSectionChange={setActiveSection}
        onHeaderThemeChange={setIsDarkHeader}
        onVideoProgress={handleVideoProgress}
        onVideoLoaded={handleVideoLoaded}
      />
    </div>
  );
}

export default App;
