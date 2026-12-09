import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './App.css';
import Layout from './Components/Layout';
import LoadingScreen from './Components/LoadingScreen';
import Navbar from './Components/Navbar';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [isDarkHeader, setIsDarkHeader] = useState(false);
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
    if (!allVideosLoaded) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    document.body.style.overflow = '';
    ScrollTrigger.refresh();
    return undefined;
  }, [allVideosLoaded]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141414]">
      <LoadingScreen progress={totalProgress} isLoaded={allVideosLoaded} />
      {allVideosLoaded && <Navbar isDark={isDarkHeader} />}
      <Layout
        onHeaderThemeChange={setIsDarkHeader}
        onVideoProgress={handleVideoProgress}
        onVideoLoaded={handleVideoLoaded}
      />
    </div>
  );
}

export default App;
