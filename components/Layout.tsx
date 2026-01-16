
import React from 'react';
import BottomNav from './BottomNav';
import { useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const isGameRoute = location.pathname.startsWith('/play/');

  return (
    <div className="min-h-screen text-white overflow-x-hidden max-w-md mx-auto relative shadow-2xl border-x border-white/5 bg-[#1a0b2e]">
      {/* Cartoon Clouds / Glows */}
      <div className="fixed top-[-10%] left-[-20%] w-[150%] h-[50%] bg-violet-600/20 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-20%] w-[100%] h-[60%] bg-fuchsia-600/20 blur-[100px] rounded-full pointer-events-none z-0" />
      
      {/* Texture */}
      <div className="fixed inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] z-0 mix-blend-overlay" />
      
      <main className={`min-h-screen relative z-10 ${isGameRoute ? '' : 'pb-28'}`}>
        {children}
      </main>
      
      {!isGameRoute && <BottomNav />}
    </div>
  );
};

export default Layout;
