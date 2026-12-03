'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { chatService } from '@/services/chatService';
import { getSocket } from '@/services/socket';
import { useAuthStore } from '@/store';

export function useUnreadTabTitle(baseTitle = 'Freelance Tech') {
  const { user } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);
  const seenMsgIdsRef = useRef(new Set());
  const originalTitleRef = useRef(baseTitle);

  const syncUnreadFromServer = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await chatService.getConversations();
      const convs = res?.data?.data || res?.data || [];
      if (Array.isArray(convs)) {
        const total = convs.reduce((sum, c) => sum + (Number(c.unreadCount) || 0), 0);
        setUnreadCount(total);
      }
    } catch {
      // Ignore transient network errors
    }
  }, [user?.id]);

  useEffect(() => {
    syncUnreadFromServer();
  }, [syncUnreadFromServer]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const cleanBase = originalTitleRef.current.replace(/^\(\d+\+?\)\s*/, '') || baseTitle;
    const badge = unreadCount > 99 ? '99+' : unreadCount;
    document.title = unreadCount > 0 ? `(${badge}) ${cleanBase}` : cleanBase;
  }, [unreadCount, baseTitle]);

  useEffect(() => {
    if (!user?.id) return;
    const socket = getSocket();

    const handleNewMessage = (msg) => {
      if (!msg?.id || msg.senderId === user.id) return;
      if (seenMsgIdsRef.current.has(msg.id)) return;
      seenMsgIdsRef.current.add(msg.id);
      setUnreadCount((prev) => prev + 1);
    };

    const handleSync = () => {
      syncUnreadFromServer();
    };

    if (socket) {
      socket.on('message:new', handleNewMessage);
      socket.on('connect', handleSync);
    }
    window.addEventListener('chat:unread-sync', handleSync);

    return () => {
      if (socket) {
        socket.off('message:new', handleNewMessage);
        socket.off('connect', handleSync);
      }
      window.removeEventListener('chat:unread-sync', handleSync);
    };
  }, [user?.id, syncUnreadFromServer]);

  return { unreadCount, syncUnreadFromServer };
}
