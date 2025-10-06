import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import MasterData from './components/MasterData';
import PermitManagement from './components/PermitManagement';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Set global background gradient
    document.body.style.background = 'linear-gradient(135deg, #f0f4f8 0%, #e1e8ed 100%)';
    document.body.style.minHeight = '100vh';
    document.body.style.margin = '0';
    document.body.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // Admin role - Master Data Management
  if (user.role === 'admin') {
    return <MasterData user={user} onLogout={handleLogout} />;
  }

  // Permit management roles
  if (['perizinan', 'sertifikasi', 'pbb'].includes(user.role)) {
    return <PermitManagement user={user} onLogout={handleLogout} />;
  }

  return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h2>Unknown Role</h2>
      <p>Your role ({user.role}) is not recognized.</p>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default App;
