import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Room from './pages/Room';

function App() {
  const [currentUser, setCurrentUser] = React.useState(() => {
    const saved = localStorage.getItem('nur_user');
    return saved ? JSON.parse(saved) : null;
  });

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 text-gray-900 font-sans">
        <header className="bg-white/70 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100 shadow-sm">
          <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <h1 className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight">Nur</h1>
            {currentUser && (
              <div className="flex items-center space-x-3">
                <img 
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.name}&backgroundColor=6366f1,a855f7&textColor=ffffff`} 
                  alt="avatar" 
                  className="w-8 h-8 rounded-full shadow-sm"
                />
                <span className="text-sm font-semibold text-gray-700">{currentUser.name}</span>
              </div>
            )}
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8 flex items-start justify-center min-h-[calc(100vh-70px)]">
          <Routes>
            <Route path="/" element={<Home currentUser={currentUser} setCurrentUser={setCurrentUser} />} />
            <Route path="/room/:joinCode" element={currentUser ? <Room currentUser={currentUser} /> : <Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;

