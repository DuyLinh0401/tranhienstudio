'use client';

import { useEffect } from 'react';
import { API_BASE_URL } from '@/lib/api';

export default function DynamicSeoTitleUpdater() {
  useEffect(() => {
    async function syncSeoTitle() {
      try {
        const res = await fetch(`${API_BASE_URL}/public/settings/seo`);
        const data = await res.json();
        if (data.success && data.data && data.data.title) {
          document.title = data.data.title;
        }
      } catch (_err) {
        // fallback
      }
    }

    syncSeoTitle();
  }, []);

  return null;
}
