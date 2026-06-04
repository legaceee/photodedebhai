'use client';

import { useEffect } from 'react';
import { useUserStore } from '../store/useUserStore';
import { Toaster, toast } from 'sonner';

export default function AppProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useUserStore();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        let res = await fetch('http://localhost:3002/api/v1/auth/whoAmI', {
          credentials: 'include',
        });
        
        if (res.status === 401) {
          // Attempt refresh
          const refreshRes = await fetch('http://localhost:3002/api/v1/auth/refresh', {
            method: 'POST',
            credentials: 'include',
          });
          if (refreshRes.ok) {
            // Retry fetch user
            res = await fetch('http://localhost:3002/api/v1/auth/whoAmI', {
              credentials: 'include',
            });
          }
        }

        if (res.ok) {
          const data = await res.json();
          setUser(data.data);
        } else {
          setUser(null);
        }
      } catch (error) {
        toast.error('Failed to fetch user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [setUser, setLoading]);

  return (
    <>
      <Toaster position="top-center" richColors />
      {children}
    </>
  );
}
