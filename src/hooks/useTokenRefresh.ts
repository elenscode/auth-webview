import { useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useAuthStore } from '../stores/authStore';

interface UseTokenRefreshOptions {
  refreshUrl: string;
  intervalMs: number;
  onRefresh?: () => void;
  onError?: (error: string) => void;
}

export function useTokenRefresh({
  refreshUrl,
  intervalMs,
  onRefresh,
  onError,
}: UseTokenRefreshOptions) {
  const token = useAuthStore((state) => state.token);
  const updateToken = useAuthStore((state) => state.updateToken);
  const logout = useAuthStore((state) => state.logout);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    const refreshToken = async () => {
      try {
        const newToken = await invoke<string>('refresh_token', {
          refreshUrl,
          currentToken: token,
        });

        updateToken(newToken);
        onRefresh?.();
        console.log('Token refreshed successfully');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('Failed to refresh token:', errorMessage);
        onError?.(errorMessage);

        // If refresh fails, logout user
        if (errorMessage.includes('401') || errorMessage.includes('unauthorized')) {
          logout();
        }
      }
    };

    // Start refresh interval
    intervalRef.current = window.setInterval(refreshToken, intervalMs);

    // Cleanup on unmount
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, [token, refreshUrl, intervalMs, updateToken, logout, onRefresh, onError]);
}
