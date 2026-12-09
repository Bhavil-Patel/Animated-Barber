import { useState } from 'react';
import './App.css';
import Layout from './Components/Layout';
import Navbar from './Components/Navbar';

function App() {
  const [isDarkHeader, setIsDarkHeader] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141414]">
      <Navbar isDark={isDarkHeader} />
      <Layout onHeaderThemeChange={setIsDarkHeader} />
    </div>
  );
}

export default App;
