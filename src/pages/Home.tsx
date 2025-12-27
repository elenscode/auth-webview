import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuthStore } from '../stores/authStore';
import { useTokenRefresh } from '../hooks/useTokenRefresh';
import { AUTH_CONFIG } from '../config/auth';

export default function Home() {
  const navigate = useNavigate();
  const { isAuthenticated, token, cookieInfo, logout } = useAuthStore();
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  // Start token refresh interval
  useTokenRefresh({
    refreshUrl: AUTH_CONFIG.refreshUrl,
    intervalMs: AUTH_CONFIG.refreshIntervalMs,
    onRefresh: () => setLastRefresh(new Date()),
  });

  useEffect(() => {
    // Redirect to auth if not authenticated
    if (!isAuthenticated) {
      navigate('/auth');
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  if (!isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Welcome to the App</h1>

      <div
        style={{
          marginTop: '30px',
          padding: '20px',
          backgroundColor: '#f5f5f5',
          borderRadius: '8px',
        }}
      >
        <h2>Authentication Info</h2>
        <div style={{ marginTop: '15px' }}>
          <p>
            <strong>Domain:</strong> {cookieInfo?.domain}
          </p>
          <p>
            <strong>Cookie Key:</strong> {cookieInfo?.key}
          </p>
          <p>
            <strong>Token:</strong>{' '}
            <code
              style={{
                backgroundColor: '#fff',
                padding: '2px 6px',
                borderRadius: '3px',
                fontSize: '12px',
              }}
            >
              {token?.substring(0, 20)}...
            </code>
          </p>
          {lastRefresh && (
            <p>
              <strong>Last Token Refresh:</strong>{' '}
              {lastRefresh.toLocaleTimeString()}
            </p>
          )}
        </div>
      </div>

      <div style={{ marginTop: '30px' }}>
        <button
          onClick={handleLogout}
          style={{
            padding: '10px 20px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '16px',
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ marginTop: '40px' }}>
        <h2>App Content</h2>
        <p>Your authenticated app content goes here...</p>
      </div>
    </div>
  );
}
