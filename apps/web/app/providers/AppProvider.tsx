'use client';

import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { useUserStore } from '../store/useUserStore';
import { Toaster, toast } from 'sonner';
import { apiUrl } from '../lib/backend';

export default function AppProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useUserStore();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        let res = await fetch(apiUrl('/auth/whoAmI'), {
          credentials: 'include',
        });
        
        if (res.status === 401) {
          // Attempt refresh
          const refreshRes = await fetch(apiUrl('/auth/refresh'), {
            method: 'POST',
            credentials: 'include',
          });
          if (refreshRes.ok) {
            // Retry fetch user
            res = await fetch(apiUrl('/auth/whoAmI'), {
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
      } catch {
        toast.error('Failed to fetch user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [setUser, setLoading]);

  return (
    <MotionConfig reducedMotion="user">
      <Toaster position="top-center" richColors />
      {children}
    </MotionConfig>
  );
}
