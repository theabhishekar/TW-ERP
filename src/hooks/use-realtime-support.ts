// @ts-nocheck
'use client';

import { useEffect, useRef } from 'react';

interface UseRealtimeSupportProps {
  onUpdate?: () => void;
  enabled?: boolean;
}

export function useRealtimeSupport({
  onUpdate,
  enabled = true
}: UseRealtimeSupportProps) {
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const connectEventSource = () => {
      eventSourceRef.current = new EventSource(
        '/api/support-requests/realtime'
      );

      eventSourceRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'update' && onUpdate) {
            onUpdate();
          }
        } catch (error) {
          console.error('Error parsing SSE data:', error);
        }
      };

      eventSourceRef.current.onerror = (error) => {
        console.error('SSE connection error:', error);
        eventSourceRef.current?.close();

        // Reconnect after 5 seconds
        setTimeout(connectEventSource, 5000);
      };
    };

    connectEventSource();

    return () => {
      eventSourceRef.current?.close();
    };
  }, [onUpdate, enabled]);

  return {
    disconnect: () => eventSourceRef.current?.close()
  };
}
