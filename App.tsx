
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Wallet from './pages/Wallet';
import Profile from './pages/Profile';
import GamesList from './pages/GamesList';
import Bonuses from './pages/Bonuses';
import PlayGame from './pages/PlayGame';

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/games" element={<GamesList />} />
            <Route path="/bonuses" element={<Bonuses />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/play/:gameId" element={<PlayGame />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
