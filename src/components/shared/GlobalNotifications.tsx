'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function GlobalNotifications({ userId }: { userId: string }) {
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    console.log(`[Realtime] Initializing subscription for user: ${userId}`);
    
    const channel = supabase
      .channel('global_messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${userId}`,
        },
        (payload) => {
          console.log('[Realtime] New message received:', payload);
          const newMessage = payload.new as any;
          
          toast.success(`New Message: ${newMessage.content.substring(0, 50)}${newMessage.content.length > 50 ? '...' : ''}`, {
            duration: 5000,
            position: 'top-right',
            icon: '💬',
            // Allow clicking to go to messages
            style: { cursor: 'pointer' },
          });
          
          // Optionally refresh the router if we are on a page that needs it
          router.refresh();
        }
      )
      .subscribe((status) => {
        console.log(`[Realtime] Status: ${status}`);
        if (status === 'CHANNEL_ERROR') {
          console.error('[Realtime] Subscription failed. Check if "messages" is in the realtime publication.');
        }
      });

    return () => {
      console.log('[Realtime] Cleaning up subscription');
      supabase.removeChannel(channel);
    };
  }, [userId, router]);

  return null; // This component doesn't render anything
}
