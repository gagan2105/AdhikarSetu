import React from 'react';
import TopBar from './components/layout/TopBar';
import Footer from './components/layout/Footer';
import AppRouter from './router';
import ToastContainer from './components/shared/Toast';

export const App = () => {
  return (
    <div className="flex flex-col min-h-screen bg-paper font-sans text-ink selection:bg-yellow/30">
      <TopBar />
      <div className="flex-1 flex flex-col">
        <AppRouter />
      </div>
      <Footer />
      <ToastContainer />
    </div>
  );
};
export default App;
