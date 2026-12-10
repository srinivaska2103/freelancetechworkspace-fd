'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '@/store';
import { chatService } from '@/services/chatService';
import apiClient from '@/services/api';
import { EmptyChatState } from './EmptyChatState';
import { ChatWallpaper } from './ChatWallpaper';
import { getSocket } from '@/services/socket';
import {
  MessageSquare,
  Search,
  Plus,
  Send,
  Paperclip,
  Mic,
  Square,
  Smile,
  BarChart2,
  MoreVertical,
  Pin,
  Check,
  CheckCheck,
  FileText,
  Image as ImageIcon,
  Download,
  Users,
  User,
  Trash2,
  Edit2,
  Edit3,
  Reply,
  X,
  Phone,
  Video,
  Info,
  Clock,
  ChevronLeft,
  Volume2
} from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';
import VoicePlayer from './VoicePlayer';

export default function ChatView() {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msgLoading, setMsgLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, direct, group, unread, pinned
  const [searchQuery, setSearchQuery] = useState('');

  // Online users presence tracking (Set of user IDs)
  const [onlineUserIds, setOnlineUserIds] = useState(new Set());
  const [userActivityMap, setUserActivityMap] = useState({});
  const [seenByMsg, setSeenByMsg] = useState(null);
  const [reactionDetailsMsg, setReactionDetailsMsg] = useState(null);
  const [showPollModal, setShowPollModal] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [pollMulti, setPollMulti] = useState(false);
  const [pollAnon, setPollAnon] = useState(false);
  const [pollVotes, setPollVotes] = useState({});
  const [mentionQuery, setMentionQuery] = useState(null);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [mentionedUserIds, setMentionedUserIds] = useState([]);
  const seenEmittedRef = useRef(new Set());

  useEffect(() => {
    if (!activeConvId || !messages.length || !user?.id) return;
    const socket = getSocket();
    if (!socket) return;
    const unreadIds = messages
      .filter((m) => m.senderId !== user.id && !seenEmittedRef.current.has(m.id))
      .map((m) => m.id);
    if (unreadIds.length > 0) {
      unreadIds.forEach((id) => seenEmittedRef.current.add(id));
      socket.emit('message:seen', { conversationId: activeConvId, messageIds: unreadIds });
      if (typeof window !== 'undefined') {
        setTimeout(() => window.dispatchEvent(new Event('chat:unread-sync')), 300);
      }
    }
  }, [activeConvId, messages, user?.id]);

  // Composer states
  const [inputText, setInputText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [editingMsg, setEditingMsg] = useState(null);

  // File Upload states
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Audio recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const recordingDurationRef = useRef(0);

  // Helper to resolve full attachment or voice audio URL
  const getFileUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const backendOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1\/?$/, '');
    return `${backendOrigin}${path.startsWith('/') ? '' : '/'}${path}`;
  };

  // Right sidebar details state
  const [showDetails, setShowDetails] = useState(false);
  const [sharedMedia, setSharedMedia] = useState({ media: [], documents: [], audio: [] });

  // Modals
  const [showNewDirectModal, setShowNewDirectModal] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [contactsList, setContactsList] = useState([]);
  const [contactSearch, setContactSearch] = useState('');

  // Group modal form
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [selectedGroupMembers, setSelectedGroupMembers] = useState([]);

  // Edit Group / Conversation Modal
  const [showEditConvModal, setShowEditConvModal] = useState(false);
  const [editConvName, setEditConvName] = useState('');
  const [editConvDesc, setEditConvDesc] = useState('');
  const [isUpdatingConv, setIsUpdatingConv] = useState(false);

  // Conversation Action Menu (MoreVertical dropdown)
  const [showConvMenu, setShowConvMenu] = useState(false);

  // Typing indicators
  const [typingUsers, setTypingUsers] = useState(new Set());
  const typingTimeoutRef = useRef(null);

  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load conversations
  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await chatService.getConversations({ search: searchQuery, filter });
      if (res.success) {
        setConversations(res.data);
        if (!activeConvId && res.data.length > 0) {
          setActiveConvId(res.data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filter, activeConvId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load active conversation details & messages
  useEffect(() => {
    if (!activeConvId) return;

    let isMounted = true;
    const fetchActiveData = async () => {
      try {
        setMsgLoading(true);
        const [convRes, msgRes] = await Promise.all([
          chatService.getConversation(activeConvId),
          chatService.getMessages(activeConvId)
        ]);

        if (isMounted) {
          if (convRes.success) setActiveConv(convRes.data);
          if (msgRes.success) setMessages(msgRes.data);
          // Mark as read
          chatService.markAsRead(activeConvId);
        }
      } catch (err) {
        console.error('Failed to load conversation details:', err);
      } finally {
        if (isMounted) setMsgLoading(false);
      }
    };

    fetchActiveData();

    // Fetch shared media
    chatService.getSharedMedia(activeConvId).then((res) => {
      if (isMounted && res.success) setSharedMedia(res.data);
    }).catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [activeConvId]);

  // Socket setup
  useEffect(() => {
    const socket = getSocket();

    const handleConnect = () => {
      if (activeConvId && messages.length > 0) {
        const unreadIds = messages
          .filter((m) => m.senderId !== user?.id)
          .map((m) => m.id);
        if (unreadIds.length > 0) {
          socket.emit('message:seen', { conversationId: activeConvId, messageIds: unreadIds });
        }
      }
      if (activeConvId) {
        socket.emit('conversation:join', activeConvId);
      }
    };

    if (activeConvId && socket.connected) {
      socket.emit('conversation:join', activeConvId);
    }

    socket.on('connect', handleConnect);

    const handleNewMessage = (newMsg) => {
      if (newMsg.conversationId === activeConvId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
        chatService.markAsRead(activeConvId);
      }

      // Update conversations list last message & reorder to top
      setConversations((prev) => {
        const updated = prev.map((c) =>
          c.id === newMsg.conversationId
            ? {
                ...c,
                messages: [newMsg],
                updatedAt: newMsg.createdAt || new Date().toISOString(),
                unreadCount: c.id === activeConvId ? 0 : (c.unreadCount || 0) + 1
              }
            : c
        );
        return [...updated].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
      });
    };

    const handleMessageEdited = (editedMsg) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === editedMsg.id ? { ...m, ...editedMsg } : m))
      );
    };

    const handleMessageDeleted = ({ messageId }) => {
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    };

    const handleTypingDisplay = ({ conversationId, userName }) => {
      if (conversationId === activeConvId) {
        setTypingUsers((prev) => new Set(prev).add(userName));
      }
    };

    const handleTypingHide = ({ conversationId, userName }) => {
      if (conversationId === activeConvId) {
        setTypingUsers((prev) => {
          const next = new Set(prev);
          next.delete(userName);
          return next;
        });
      }
    };

    const handleReaction = ({ messageId, emoji, action, userId }) => {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== messageId) return m;
          let reactions = m.reactions || [];
          if (action === 'added') {
            reactions = [...reactions, { emoji, userId }];
          } else {
            reactions = reactions.filter((r) => !(r.emoji === emoji && r.userId === userId));
          }
          return { ...m, reactions };
        })
      );
    };

    const handleUsersOnline = (userIds) => {
      if (Array.isArray(userIds)) {
        setOnlineUserIds(new Set(userIds));
      }
    };

    const handleUserStatus = ({ userId, status, activityStatus }) => {
      const normalizedStatus = (status || '').toUpperCase();
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        if (normalizedStatus === 'ONLINE') {
          next.add(userId);
        } else {
          next.delete(userId);
        }
        return next;
      });
      if (activityStatus) {
        setUserActivityMap((prev) => ({ ...prev, [userId]: activityStatus }));
      }
    };

    const handleConversationDeleted = ({ conversationId }) => {
      setConversations((prev) => prev.filter((c) => c.id !== conversationId));
      if (activeConvId === conversationId) {
        setActiveConvId(null);
        setActiveConv(null);
        setMessages([]);
      }
    };

    const handleConversationUpdated = (updatedConv) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === updatedConv.id ? { ...c, ...updatedConv } : c))
      );
      if (activeConvId === updatedConv.id) {
        setActiveConv((prev) => ({ ...prev, ...updatedConv }));
      }
    };

    const handleMessageStatus = ({ conversationId, messageIds, messageId, userId: readerId, userName, status, timestamp }) => {
      if (conversationId !== activeConvId) return;
      const targetIds = new Set(messageIds || (messageId ? [messageId] : []));
      setMessages((prev) =>
        prev.map((m) => {
          if (!targetIds.has(m.id)) return m;
          if (status === 'SEEN') {
            const existing = m.readBy || m.reads || m.seenBy || [];
            const already = existing.some((r) => (r.userId || r.user?.id || r.id) === readerId);
            const nextReadBy = already
              ? existing
              : [...existing, { userId: readerId, user: { id: readerId, name: userName }, readAt: timestamp || new Date() }];
            return { ...m, status: 'SEEN', readBy: nextReadBy };
          }
          if (status === 'DELIVERED' && m.status !== 'SEEN') {
            return { ...m, status: 'DELIVERED' };
          }
          return m;
        })
      );
    };

    socket.on('users:online', handleUsersOnline);
    if (socket.connected) {
      socket.emit('users:get');
    }
    socket.on('user:status', handleUserStatus);
    socket.on('message:status', handleMessageStatus);
    socket.on('message:new', handleNewMessage);
    socket.on('message:edited', handleMessageEdited);
    socket.on('message:deleted', handleMessageDeleted);
    socket.on('typing:display', handleTypingDisplay);
    socket.on('typing:hide', handleTypingHide);
    socket.on('message:reaction', handleReaction);
    socket.on('conversation:deleted', handleConversationDeleted);
    socket.on('conversation:updated', handleConversationUpdated);
    socket.on('conversation:update', handleConversationUpdated);

    return () => {
      if (activeConvId) {
        socket.emit('conversation:leave', activeConvId);
      }
      socket.off('connect', handleConnect);
      socket.off('users:online', handleUsersOnline);
      socket.off('user:status', handleUserStatus);
      socket.off('message:status', handleMessageStatus);
      socket.off('message:new', handleNewMessage);
      socket.off('message:edited', handleMessageEdited);
      socket.off('message:deleted', handleMessageDeleted);
      socket.off('typing:display', handleTypingDisplay);
      socket.off('typing:hide', handleTypingHide);
      socket.off('message:reaction', handleReaction);
      socket.off('conversation:deleted', handleConversationDeleted);
      socket.off('conversation:updated', handleConversationUpdated);
      socket.off('conversation:update', handleConversationUpdated);
    };
  }, [activeConvId]);

  // Handle typing indicator trigger
  const handleInputChange = (e) => {
    setInputText(e.target.value);
    const socket = getSocket();
    if (activeConvId) {
      socket.emit('typing:start', { conversationId: activeConvId });
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing:stop', { conversationId: activeConvId });
      }, 2000);
    }
  };

  // Send message
  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if ((!inputText.trim() && attachments.length === 0) || !activeConvId) return;

    try {
      if (editingMsg) {
        await chatService.editMessage(editingMsg.id, inputText);
        setEditingMsg(null);
        setInputText('');
        return;
      }

      const payload = {
        content: inputText.trim() || null,
        messageType: attachments.length > 0 ? (attachments[0].mimeType?.startsWith('audio/') ? 'AUDIO' : 'FILE') : 'TEXT',
        replyToId: replyTo?.id || null,
        attachments: attachments
      };

      setInputText('');
      setAttachments([]);
      setReplyTo(null);
      setShowEmojiPicker(false);

      const res = await chatService.sendMessage(activeConvId, payload);
      if (res.success) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === res.data.id)) return prev;
          return [...prev, res.data];
        });
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  // File Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      const res = await chatService.uploadAttachment(formData);
      if (res.success) {
        setAttachments((prev) => [...prev, res.data]);
      }
    } catch (err) {
      console.error('Failed to upload file:', err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Voice recording
  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Your browser does not support audio recording.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      // Detect best supported audio mimeType across Chrome, Firefox, Safari, Edge
      let mimeType = 'audio/webm';
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          mimeType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/webm')) {
          mimeType = 'audio/webm';
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
          mimeType = 'audio/ogg;codecs=opus';
        }
      }

      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Stop audio hardware stream
        if (audioStreamRef.current) {
          audioStreamRef.current.getTracks().forEach((track) => track.stop());
          audioStreamRef.current = null;
        }

        const duration = recordingDurationRef.current || 1;
        const actualMime = mediaRecorder.mimeType || 'audio/webm';
        const ext = actualMime.includes('mp4') ? 'mp4' : actualMime.includes('ogg') ? 'ogg' : 'webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: actualMime });

        if (audioBlob.size === 0) {
          console.warn('Voice recording blob is empty');
          return;
        }

        const audioFile = new File([audioBlob], `voice-recording-${Date.now()}.${ext}`, { type: actualMime });

        try {
          setUploading(true);
          const formData = new FormData();
          formData.append('file', audioFile);
          formData.append('duration', String(duration));
          const res = await chatService.uploadAttachment(formData);
          if (res.success && activeConvId) {
            // Auto send voice note
            const sendRes = await chatService.sendMessage(activeConvId, {
              messageType: 'AUDIO',
              attachments: [res.data]
            });
            if (sendRes.success) {
              setMessages((prev) => {
                if (prev.some((m) => m.id === sendRes.data.id)) return prev;
                return [...prev, sendRes.data];
              });
            }
          }
        } catch (err) {
          console.error('Failed to send voice recording:', err);
          alert('Failed to send voice message. Please try again.');
        } finally {
          setUploading(false);
          setRecordingTime(0);
          recordingDurationRef.current = 0;
          audioChunksRef.current = [];
        }
      };

      mediaRecorder.start(200); // 200ms timeslices so data chunks stream reliably
      setIsRecording(true);
      setRecordingTime(0);
      recordingDurationRef.current = 0;

      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = setInterval(() => {
        recordingDurationRef.current += 1;
        setRecordingTime(recordingDurationRef.current);
      }, 1000);
    } catch (err) {
      console.error('Microphone permission denied or unavailable:', err);
      alert('Microphone access is required to record voice messages. Please allow microphone permissions in your browser.');
    }
  };

  const stopRecording = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const cancelRecording = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      // Discard recorded chunks
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    audioChunksRef.current = [];
    setIsRecording(false);
    setRecordingTime(0);
    recordingDurationRef.current = 0;
  };

  // Contact list search modal
  const openContactsModal = async () => {
    setShowNewDirectModal(true);
    try {
      const res = await chatService.searchContacts('');
      if (res.success) setContactsList(res.data);
    } catch (err) {
      console.error('Failed to search contacts:', err);
    }
  };

  const handleContactSelect = async (targetUserId) => {
    try {
      const res = await chatService.getOrCreateDirect(targetUserId);
      if (res.success) {
        setShowNewDirectModal(false);
        setActiveConvId(res.data.id);
        loadConversations();
      }
    } catch (err) {
      console.error('Failed to open direct conversation:', err);
    }
  };

  // Group creation
  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    try {
      const res = await chatService.createGroup({
        name: groupName.trim(),
        description: groupDesc.trim(),
        memberUserIds: selectedGroupMembers
      });
      if (res.success) {
        setShowNewGroupModal(false);
        setGroupName('');
        setGroupDesc('');
        setSelectedGroupMembers([]);
        setActiveConvId(res.data.id);
        loadConversations();
      }
    } catch (err) {
      console.error('Failed to create group:', err);
    }
  };

  // Edit Conversation (Group title & description)
  const openEditConvModal = (conv) => {
    const targetConv = conv || activeConv;
    if (!targetConv) return;
    setEditConvName(targetConv.name || '');
    setEditConvDesc(targetConv.description || '');
    setShowEditConvModal(true);
    setShowConvMenu(false);
  };

  const handleUpdateConversation = async (e) => {
    e.preventDefault();
    if (!activeConvId || !editConvName.trim()) return;

    setIsUpdatingConv(true);
    try {
      const res = await chatService.updateConversation(activeConvId, {
        name: editConvName.trim(),
        description: editConvDesc.trim() || null
      });

      if (res.success) {
        setShowEditConvModal(false);
        setActiveConv((prev) => ({ ...prev, ...res.data }));
        setConversations((prev) =>
          prev.map((c) => (c.id === activeConvId ? { ...c, ...res.data } : c))
        );
      }
    } catch (err) {
      console.error('Failed to update conversation:', err);
      alert(err.response?.data?.message || 'Failed to update conversation');
    } finally {
      setIsUpdatingConv(false);
    }
  };

  // Delete Conversation (Direct chat or Group chat)
  const handleDeleteConversation = async (convId, isGroup, title) => {
    const promptText = isGroup
      ? `Are you sure you want to delete group "${title}"? All messages and attachments will be permanently removed for all members.`
      : `Are you sure you want to delete this direct chat with "${title}"? All message history will be removed.`;

    if (!confirm(promptText)) return;

    try {
      const targetId = convId || activeConvId;
      const res = await chatService.deleteConversation(targetId);
      if (res.success) {
        setConversations((prev) => prev.filter((c) => c.id !== targetId));
        if (activeConvId === targetId) {
          setActiveConvId(null);
          setActiveConv(null);
          setMessages([]);
        }
        setShowConvMenu(false);
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
      alert(err.response?.data?.message || 'Failed to delete conversation');
    }
  };

  // Clear Messages in active chat
  const handleClearMessages = async (convId) => {
    const targetId = convId || activeConvId;
    if (!confirm('Are you sure you want to clear all messages in this chat?')) return;

    try {
      const res = await chatService.clearConversation(targetId);
      if (res.success) {
        if (activeConvId === targetId) {
          setMessages([]);
        }
        setConversations((prev) =>
          prev.map((c) => (c.id === targetId ? { ...c, messages: [] } : c))
        );
        setShowConvMenu(false);
      }
    } catch (err) {
      console.error('Failed to clear messages:', err);
      alert(err.response?.data?.message || 'Failed to clear chat');
    }
  };

  // Helper for conversation title & avatar
  const getConvMeta = (conv) => {
    if (!conv) return { title: '', subtitle: '', avatar: null, isOnline: false };
    if (conv.type === 'GROUP') {
      return {
        title: conv.name,
        subtitle: `${conv.members?.length || 0} members`,
        avatar: conv.avatarUrl,
        isGroup: true
      };
    }
    const otherMember = conv.members?.find((m) => m.userId !== user?.id)?.user;
    const isOnline = otherMember
      ? onlineUserIds.has(otherMember.id) || Boolean(otherMember.isOnline || otherMember.isCheckedIn)
      : false;
    return {
      title: otherMember ? `${otherMember.firstName} ${otherMember.lastName}` : 'Direct Chat',
      subtitle: otherMember?.employee?.designation?.title || otherMember?.role || 'Staff Member',
      avatar: otherMember?.avatarUrl,
      isOnline: isOnline,
      activityStatus: otherMember?.id ? (userActivityMap[otherMember.id] || otherMember?.activityStatus) : undefined,
      isGroup: false
    };
  };

  const activeMeta = getConvMeta(activeConv);

  return (
    <div className="flex flex-1 h-full max-h-full bg-slate-50 dark:bg-slate-950 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-sm">
      {/* 1. LEFT SIDEBAR: Conversation List */}
      <div className="w-80 sm:w-96 flex-shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-600/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 dark:text-white leading-tight">Messages</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">Freelance Tech Real-Time Chat</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={openContactsModal}
                title="New Direct Message"
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setShowNewGroupModal(true);
                  chatService.searchContacts('').then((res) => {
                    if (res.success) setContactsList(res.data);
                  });
                }}
                title="Create Group"
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <Users className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search chats, colleagues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/80 border border-transparent rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 mt-3 overflow-x-auto no-scrollbar">
            {['all', 'direct', 'group', 'unread', 'pinned'].map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition whitespace-nowrap ${
                  filter === t
                    ? 'bg-[#873CE8] text-white shadow-2xs'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation List Items */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
          {loading ? (
            <div className="p-3 space-y-3" aria-label="Loading chats">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="flex items-center gap-3 p-2.5 rounded-xl animate-pulse">
                  <div className="w-11 h-11 rounded-2xl bg-slate-200 dark:bg-slate-800 shrink-0" />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="h-3.5 w-28 rounded-md bg-slate-200 dark:bg-slate-800" />
                      <div className="h-2.5 w-10 rounded-md bg-slate-100 dark:bg-slate-800/70" />
                    </div>
                    <div className="h-3 w-40 rounded-md bg-slate-100 dark:bg-slate-800/70" />
                  </div>
                </div>
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">No conversations found</p>
              <button
                onClick={openContactsModal}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 rounded-lg hover:bg-purple-100 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Start First Chat
              </button>
            </div>
          ) : (
            conversations.map((conv) => {
              const meta = getConvMeta(conv);
              const isActive = conv.id === activeConvId;
              const lastMsg = conv.messages?.[0];

              return (
                <div
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`mx-2 my-1 p-3 flex items-center justify-between gap-3 cursor-pointer transition-all rounded-2xl group/item ${
                    isActive
                      ? 'bg-purple-50/90 dark:bg-purple-950/40 ring-1 ring-purple-200/80 dark:ring-purple-800/50 shadow-xs'
                      : 'hover:bg-slate-50/90 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="relative flex-shrink-0">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                        {meta.isGroup ? <Users className="w-5 h-5" /> : meta.title?.slice(0, 2).toUpperCase()}
                      </div>
                      {meta.isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{meta.title}</h4>
                        {lastMsg && (
                          <span className="text-[10px] text-slate-400 flex-shrink-0 ml-1">
                            {new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-500 truncate">
                          {lastMsg ? (
                            lastMsg.messageType === 'AUDIO' ? (
                              '🎤 Voice note'
                            ) : lastMsg.attachments?.length > 0 ? (
                              '📎 Attachment'
                            ) : (
                              lastMsg.content
                            )
                          ) : (
                            <span className="italic text-slate-400">Empty conversation</span>
                          )}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="ml-2 w-5 h-5 bg-purple-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick delete conversation button on list hover */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteConversation(conv.id, meta.isGroup, meta.title);
                    }}
                    className="opacity-0 group-hover/item:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition shrink-0"
                    title={meta.isGroup ? 'Delete Group' : 'Delete Direct Chat'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. MAIN CHAT AREA */}
      {activeConv ? (
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 min-w-0">
          {/* Conversation Header */}
          <div className="h-16 px-6 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-sm">
                  {activeMeta.isGroup ? <Users className="w-5 h-5" /> : activeMeta.title?.slice(0, 2).toUpperCase()}
                </div>
                {activeMeta.isOnline && (
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{activeMeta.title}</h3>
                <p className="text-xs text-slate-400 truncate">
                  {activeMeta.isGroup
                    ? activeMeta.subtitle
                    : activeMeta.activityStatus === 'ON_BREAK'
                    ? 'On Break'
                    : activeMeta.activityStatus === 'ON_LUNCH'
                    ? 'At Lunch'
                    : activeMeta.isOnline
                    ? 'Active Now'
                    : 'Offline'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 relative">
              {/* Edit Chat Option (available for groups or conversation management) */}
              {activeMeta.isGroup && (
                <button
                  onClick={() => openEditConvModal(activeConv)}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-purple-600 transition"
                  title="Edit Group Chat"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              )}

              {/* Delete Conversation Options Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowConvMenu(!showConvMenu)}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition"
                  title="Chat Options"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>

                {showConvMenu && (
                  <div className="absolute right-0 top-11 w-52 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    {activeMeta.isGroup && (
                      <button
                        onClick={() => openEditConvModal(activeConv)}
                        className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-700 flex items-center gap-2.5 transition"
                      >
                        <Edit2 className="w-4 h-4 text-purple-600" />
                        <span>Edit Group Info</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleClearMessages(activeConv.id)}
                      className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition"
                    >
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>Clear All Messages</span>
                    </button>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      onClick={() => handleDeleteConversation(activeConv.id, activeMeta.isGroup, activeMeta.title)}
                      className="w-full px-4 py-2.5 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 transition"
                    >
                      <Trash2 className="w-4 h-4 text-rose-500" />
                      <span>{activeMeta.isGroup ? 'Delete Group' : 'Delete Direct Chat'}</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowDetails(!showDetails)}
                className={`p-2 rounded-xl transition ${
                  showDetails ? 'bg-purple-100 text-purple-600' : 'text-slate-500 hover:bg-slate-100'
                }`}
                title="Conversation Info & Files"
              >
                <Info className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="relative flex-1 overflow-hidden">
            <ChatWallpaper />
            <div className="relative z-10 h-full overflow-y-auto p-6 space-y-4">
            {msgLoading ? (
              <div className="space-y-4 p-4" aria-label="Loading messages">
                <div className="flex items-end gap-2 animate-pulse">
                  <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
                  <div className="h-11 w-48 rounded-2xl rounded-bl-sm bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="flex justify-end animate-pulse">
                  <div className="h-12 w-56 rounded-2xl rounded-br-sm bg-purple-200/70 dark:bg-purple-900/40" />
                </div>
                <div className="flex items-end gap-2 animate-pulse">
                  <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
                  <div className="h-16 w-64 rounded-2xl rounded-bl-sm bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="flex justify-end animate-pulse">
                  <div className="h-10 w-36 rounded-2xl rounded-br-sm bg-purple-200/70 dark:bg-purple-900/40" />
                </div>
              </div>
            ) : messages.length === 0 ? (
              <EmptyChatState isGroup={activeMeta.isGroup} title={activeMeta.title} />
            ) : (
              messages.map((msg, msgIdx) => {
                const isMe = msg.senderId === user?.id;
                const msgDate = msg.createdAt ? new Date(msg.createdAt) : null;
                const prevDate = msgIdx > 0 && messages[msgIdx - 1]?.createdAt ? new Date(messages[msgIdx - 1].createdAt) : null;
                const showDateSep =
                  msgDate && (!prevDate || msgDate.toDateString() !== prevDate.toDateString());
                const formatDateLabel = (d) => {
                  const now = new Date();
                  const yest = new Date();
                  yest.setDate(now.getDate() - 1);
                  if (d.toDateString() === now.toDateString()) return 'Today';
                  if (d.toDateString() === yest.toDateString()) return 'Yesterday';
                  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
                };
                return (
                  <div key={msg.id}>
                    {showDateSep && (
                      <div className="flex justify-center my-3">
                        <span className="px-3 py-1 rounded-full bg-white/90 border border-[#E8E8EF] text-[11px] font-semibold text-[#737487] shadow-2xs">
                          {formatDateLabel(msgDate)}
                        </span>
                      </div>
                    )}
                  <div
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
                  >
                    {!isMe && (
                      <span className="text-[11px] font-semibold text-slate-400 mb-1 ml-1">
                        {msg.sender?.firstName} {msg.sender?.lastName}
                      </span>
                    )}

                    {/* Reply to snippet */}
                    {msg.replyTo && (
                      <div className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-lg px-2.5 py-1 mb-1 border-l-2 border-purple-500 max-w-md truncate">
                        Replying to: {msg.replyTo.content || 'Attachment'}
                      </div>
                    )}

                    <div className="flex items-end gap-2 max-w-[85%] sm:max-w-md">
                      {/* Message Bubble */}
                      <div
                        className={`rounded-2xl p-3.5 shadow-sm text-xs leading-relaxed relative ${
                          isMe
                            ? 'bg-[#873CE8] text-white rounded-br-none shadow-2xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-none'
                        }`}
                      >
                        {/* Audio voice note player */}
                        {msg.messageType === 'AUDIO' && msg.attachments?.[0] && (
                          <div className="py-1">
                            <VoicePlayer
                              src={getFileUrl(msg.attachments[0].storagePath)}
                              initialDuration={msg.attachments[0].duration || 0}
                              isMe={isMe}
                            />
                          </div>
                        )}

                        {/* File Attachment */}
                        {msg.attachments && msg.attachments.length > 0 && msg.messageType !== 'AUDIO' && (
                          <div className="space-y-2 mb-2">
                            {msg.attachments.map((att) =>
                              att.mimeType.startsWith('image/') ? (
                                <img
                                  key={att.id}
                                  src={getFileUrl(att.storagePath)}
                                  alt={att.fileName}
                                  className="w-full max-h-60 rounded-xl object-cover cursor-pointer"
                                />
                              ) : (
                                <div
                                  key={att.id}
                                  className={`flex items-center gap-2 p-2 rounded-xl text-xs ${
                                    isMe ? 'bg-purple-700 text-white' : 'bg-slate-200 dark:bg-slate-700'
                                  }`}
                                >
                                  <FileText className="w-4 h-4 flex-shrink-0" />
                                  <span className="truncate flex-1 font-medium">{att.fileName}</span>
                                  <a
                                    href={getFileUrl(att.storagePath)}
                                    download
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1 hover:opacity-80"
                                  >
                                    <Download className="w-4 h-4" />
                                  </a>
                                </div>
                              )
                            )}
                          </div>
                        )}

                        {/* Text Content */}
                        {msg.content && msg.content.startsWith('[POLL]') ? (() => {
                          let poll = null;
                          try {
                            poll = JSON.parse(msg.content.slice(6));
                          } catch {
                            poll = null;
                          }
                          if (!poll) return <p className="break-words">{msg.content}</p>;
                          const reactions = msg.reactions || [];
                          const totalVotes = reactions.filter((r) => r.emoji?.startsWith('POLL_OPT_')).length;
                          return (
                            <div className="min-w-[230px] space-y-2 py-0.5">
                              <div className="font-bold text-xs">{poll.question}</div>
                              <div className="space-y-1.5">
                                {(poll.options || []).map((opt, idx) => {
                                  const key = `POLL_OPT_${idx}`;
                                  const optVotes = reactions.filter((r) => r.emoji === key);
                                  const iVoted = optVotes.some((r) => (r.userId || r.user?.id) === user?.id);
                                  const pct = totalVotes > 0 ? Math.round((optVotes.length / totalVotes) * 100) : 0;
                                  return (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => chatService.toggleReaction(msg.id, key)}
                                      className={`w-full text-left rounded-xl px-2.5 py-1.5 text-[11px] border transition relative overflow-hidden cursor-pointer ${
                                        isMe
                                          ? iVoted
                                            ? 'bg-white/25 border-white/60 text-white'
                                            : 'bg-white/10 border-white/25 text-white/90 hover:bg-white/20'
                                          : iVoted
                                          ? 'bg-[#F3EAFF] border-[#873CE8] text-[#211B2C]'
                                          : 'bg-slate-50 border-[#E8E8EF] text-[#171725] hover:bg-[#FAF7FF]'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between relative z-10 font-medium">
                                        <span>{opt}</span>
                                        <span className="font-bold">{optVotes.length} ({pct}%)</span>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                              <div className="text-[10px] opacity-75">
                                {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'} {poll.anon ? '• Anonymous' : ''}
                              </div>
                            </div>
                          );
                        })() : msg.content && (
                          <p className="break-words">
                            {msg.content.split(/(https?:\/\/[^\s]+|@[A-Za-z0-9_.-]+(?:\s[A-Za-z0-9_.-]+)?)/g).map((part, idx) =>
                              /^https?:\/\/[^\s]+$/.test(part) ? (
                                <a
                                  key={idx}
                                  href={part}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline break-all hover:opacity-80"
                                >
                                  {part}
                                </a>
                              ) : /^@/.test(part) ? (
                                <span
                                  key={idx}
                                  className={`font-semibold px-1 py-0.5 rounded ${
                                    isMe ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-700'
                                  }`}
                                >
                                  {part}
                                </span>
                              ) : (
                                part
                              )
                            )}
                          </p>
                        )}

                        {/* Timestamp & receipts */}
                        <div
                          className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                            isMe ? 'text-purple-200' : 'text-slate-400'
                          }`}
                        >
                          {msg.isEdited && <span className="italic mr-1">(edited)</span>}
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isMe && (() => {
                            const explicitReaders = msg.readBy || msg.reads || msg.seenBy || [];
                            const memberReaders = (activeConv?.members || []).filter(
                              (m) =>
                                (m.userId || m.user?.id) !== msg.senderId &&
                                m.lastReadAt &&
                                new Date(m.lastReadAt) >= new Date(msg.createdAt)
                            );
                            const readers = explicitReaders.length > 0 ? explicitReaders : memberReaders;
                            const hasSeen = readers.length > 0 || msg.status === 'SEEN';
                            const isDelivered = hasSeen || msg.status === 'DELIVERED';
                            return (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSeenByMsg(msg);
                                }}
                                className="inline-flex items-center ml-0.5 hover:opacity-90 cursor-pointer"
                                title={hasSeen ? 'Seen by (click for details)' : 'Message status (click for details)'}
                              >
                                {isDelivered ? (
                                  <CheckCheck className={`w-3.5 h-3.5 ${hasSeen ? 'text-sky-300' : 'text-white/80'}`} />
                                ) : (
                                  <Check className="w-3.5 h-3.5 text-white/70" />
                                )}
                              </button>
                            );
                          })()}
                        </div>
                      </div>

                        {/* Reactions and Message action menu */}
                        <div className="opacity-0 group-hover:opacity-100 transition-all duration-150 flex items-center gap-1 bg-white shadow-md border border-slate-200 rounded-xl px-1.5 py-0.5">
                          <button
                            onClick={() => chatService.toggleReaction(msg.id, '❤️')}
                            className="p-1 hover:bg-slate-100 rounded-lg text-xs transition"
                            title="Love"
                          >
                            ❤️
                          </button>
                          <button
                            onClick={() => chatService.toggleReaction(msg.id, '👍')}
                            className="p-1 hover:bg-slate-100 rounded-lg text-xs transition"
                            title="Like"
                          >
                            👍
                          </button>
                          <button
                            onClick={() => setReplyTo(msg)}
                            className="p-1 hover:bg-slate-100 rounded-lg text-slate-600 transition"
                            title="Reply"
                          >
                            <Reply className="w-3.5 h-3.5" />
                          </button>
                          {isMe && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingMsg(msg);
                                  setInputText(msg.content || '');
                                }}
                                className="p-1 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-purple-600 transition"
                                title="Edit Message"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={async () => {
                                  if (confirm('Are you sure you want to delete this message?')) {
                                    try {
                                      await chatService.deleteMessage(msg.id);
                                      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
                                    } catch (err) {
                                      console.error('Delete message error:', err);
                                      alert('Failed to delete message');
                                    }
                                  }
                                }}
                                className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition"
                                title="Delete Message"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                    </div>

                    {/* Reactions display */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="flex items-center gap-1 mt-1 ml-1">
                        {Array.from(new Set(msg.reactions.map((r) => r.emoji))).map((emoji) => {
                          const emojiReactions = msg.reactions.filter((r) => r.emoji === emoji);
                          const count = emojiReactions.length;
                          const iReacted = emojiReactions.some((r) => (r.userId || r.user?.id) === user?.id);
                          return (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => setReactionDetailsMsg(msg)}
                              className={`text-xs border rounded-full px-2 py-0.5 flex items-center gap-1 cursor-pointer transition ${
                                iReacted
                                  ? 'bg-purple-100 border-purple-300 text-purple-700 dark:bg-purple-900/50 dark:border-purple-700 dark:text-purple-200'
                                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {emoji} <span className="text-[10px] font-semibold">{count}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  </div>
                );
              })
            )}

            {/* Typing indicators */}
            {typingUsers.size > 0 && (
              <div className="flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400 italic">
                <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse" />
                {Array.from(typingUsers).join(', ')} typing...
              </div>
            )}

            <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Edit Message Indicator Banner */}
          {editingMsg && (
            <div className="px-6 py-2 bg-purple-50 border-t border-purple-200 flex items-center justify-between text-xs">
              <div className="truncate flex items-center gap-2">
                <Edit3 className="w-3.5 h-3.5 text-purple-600" />
                <span className="font-bold text-purple-700">Editing Message:</span>
                <span className="text-slate-600 truncate">{editingMsg.content}</span>
              </div>
              <button
                onClick={() => {
                  setEditingMsg(null);
                  setInputText('');
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
                title="Cancel Edit"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Reply Banner */}
          {replyTo && (
            <div className="px-6 py-2 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
              <div className="truncate">
                <span className="font-bold text-purple-600">Replying to {replyTo.sender?.firstName}:</span>{' '}
                <span className="text-slate-500">{replyTo.content || 'Attachment'}</span>
              </div>
              <button onClick={() => setReplyTo(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Pending Attachments preview */}
          {attachments.length > 0 && (
            <div className="px-6 py-2 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center gap-3 overflow-x-auto">
              {attachments.map((att, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-1 bg-white dark:bg-slate-700 rounded-lg text-xs border border-slate-200 dark:border-slate-600">
                  <FileText className="w-3.5 h-3.5 text-purple-600" />
                  <span className="truncate max-w-[150px]">{att.fileName}</span>
                  <button
                    onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 3. MESSAGE COMPOSER */}
          <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 relative">
            {showEmojiPicker && (
              <div className="absolute bottom-20 left-6 z-50">
                <EmojiPicker
                  onEmojiClick={(emojiData) => {
                    setInputText((prev) => prev + emojiData.emoji);
                    setShowEmojiPicker(false);
                  }}
                />
              </div>
            )}

            {isRecording ? (
              <div className="flex items-center justify-between bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-3">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-rose-600 animate-ping" />
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                    Recording audio: {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={cancelRecording}
                    className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={stopRecording}
                    className="px-4 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition"
                  >
                    Send Voice Note
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="p-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                  title="Attach file / image"
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowPollModal(true)}
                  className="p-2.5 text-slate-400 hover:text-[#873CE8] hover:bg-[#F3EAFF] rounded-xl transition"
                  title="Create Poll"
                >
                  <BarChart2 className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                  title="Emoji"
                >
                  <Smile className="w-5 h-5" />
                </button>

                <div className="relative flex-1">
                  {mentionQuery !== null && (() => {
                    const candidates = (activeConv?.members || [])
                      .map((m) => m.user || m)
                      .filter((u) => (u.id || u.userId) !== user?.id)
                      .filter((u) => {
                        const name = `${u.firstName || ''} ${u.lastName || ''}`.trim().toLowerCase();
                        const role = (u.role || '').toLowerCase();
                        return !mentionQuery || name.includes(mentionQuery.toLowerCase()) || role.includes(mentionQuery.toLowerCase());
                      })
                      .slice(0, 6);
                    const showAllOption =
                      activeConv?.type === 'GROUP' &&
                      (!mentionQuery || 'all'.includes(mentionQuery.toLowerCase()));
                    if (!showAllOption && candidates.length === 0) return null;
                    return (
                      <div className="absolute bottom-full left-0 mb-2 w-72 bg-white dark:bg-[#1A1835] rounded-2xl shadow-xl border border-slate-200 dark:border-[#262447] py-1.5 z-40 max-h-56 overflow-y-auto">
                        {showAllOption && (
                          <button
                            type="button"
                            onClick={() => {
                              const replaced = inputText.replace(/@([^\s@]*)$/, '@all ');
                              setInputText(replaced);
                              const allIds = (activeConv?.members || [])
                                .map((m) => m.userId || m.user?.id)
                                .filter((uid) => uid && uid !== user?.id);
                              setMentionedUserIds((prev) => Array.from(new Set([...prev, ...allIds])));
                              setMentionQuery(null);
                            }}
                            className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-xs hover:bg-[#F3EAFF] dark:hover:bg-purple-900/40 transition border-b border-slate-100 dark:border-[#262447]"
                          >
                            <div className="w-7 h-7 rounded-full bg-[#873CE8] text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                              @
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-[#873CE8] truncate">@all</div>
                              <div className="text-[10px] text-[#737487] truncate">Mention all group members</div>
                            </div>
                          </button>
                        )}
                        {candidates.map((u, idx) => {
                          const uid = u.id || u.userId;
                          const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.name || 'Member';
                          return (
                            <button
                              key={uid}
                              type="button"
                              onClick={() => {
                                const replaced = inputText.replace(/@([^\s@]*)$/, `@${name} `);
                                setInputText(replaced);
                                setMentionedUserIds((prev) => (prev.includes(uid) ? prev : [...prev, uid]));
                                setMentionQuery(null);
                              }}
                              className={`w-full px-3 py-2 flex items-center gap-2.5 text-left text-xs transition ${
                                idx === mentionIndex ? 'bg-purple-50 dark:bg-purple-900/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                              }`}
                            >
                              <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-[10px] shrink-0">
                                {name.slice(0, 2).toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold text-slate-900 dark:text-white truncate">{name}</div>
                                <div className="text-[10px] text-slate-400 truncate">{u.role || 'Staff'}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                  <input
                    type="text"
                    placeholder={editingMsg ? 'Edit message...' : 'Write your message...'}
                    value={inputText}
                    onChange={(e) => {
                      handleInputChange(e);
                      const val = e.target.value;
                      const match = val.match(/@([^\s@]*)$/);
                      if (match) {
                        setMentionQuery(match[1]);
                        setMentionIndex(0);
                      } else {
                        setMentionQuery(null);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (mentionQuery !== null && e.key === 'Escape') {
                        setMentionQuery(null);
                      }
                    }}
                    onPaste={async (e) => {
                    const items = Array.from(e.clipboardData?.items || []);
                    const imageItem = items.find((item) => item.type.startsWith('image/'));
                    if (!imageItem || !activeConvId) return;
                    e.preventDefault();
                    const file = imageItem.getAsFile();
                    if (!file) return;
                    try {
                      const formData = new FormData();
                      formData.append('file', file);
                      const uploadRes = await apiClient.post('/chat/upload', formData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                      });
                      const fileData = uploadRes.data?.data || uploadRes.data;
                      const uploadedUrl = fileData?.storagePath || fileData?.url || fileData?.fileUrl;
                      if (uploadedUrl) {
                        await chatService.sendMessage(activeConvId, {
                          content: inputText.trim() || '',
                          type: 'IMAGE',
                          attachments: [
                            {
                              storagePath: uploadedUrl,
                              mimeType: fileData.mimeType || file.type || 'image/png',
                              fileName: fileData.fileName || file.name || 'pasted-image.png',
                              fileSize: fileData.fileSize || file.size
                            }
                          ]
                        });
                        setInputText('');
                      }
                    } catch (err) {
                      console.error('Paste image failed:', err);
                    }
                  }}
                  className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800/70 border border-transparent rounded-2xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
                </div>

                <button
                  type="button"
                  onClick={startRecording}
                  className="p-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                  title="Record voice message"
                >
                  <Mic className="w-5 h-5" />
                </button>

                <button
                  type="submit"
                  disabled={!inputText.trim() && attachments.length === 0}
                  className="p-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-2xl transition shadow-md shadow-purple-600/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-slate-900">
          <div className="w-16 h-16 rounded-3xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Select a Conversation</h2>
          <p className="text-xs text-slate-400 max-w-sm mt-1">
            Choose a colleague or team channel from the sidebar to start collaborating.
          </p>
        </div>
      )}

      {/* 4. RIGHT SIDEBAR: Conversation Details & Shared Media */}
      {showDetails && activeConv && (
        <div className="w-80 flex-shrink-0 bg-white dark:bg-slate-900 border-l border-slate-200/80 dark:border-slate-800 flex flex-col overflow-y-auto p-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Conversation Info</h3>
            <button onClick={() => setShowDetails(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Avatar and Title */}
          <div className="py-6 text-center border-b border-slate-100 dark:border-slate-800">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xl mx-auto shadow-sm mb-3">
              {activeMeta.isGroup ? <Users className="w-8 h-8" /> : activeMeta.title?.slice(0, 2).toUpperCase()}
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{activeMeta.title}</h4>
            <p className="text-xs text-slate-400">{activeMeta.subtitle}</p>
          </div>

          {/* Members list if group */}
          {activeConv.type === 'GROUP' && (
            <div className="py-4 border-b border-slate-100 dark:border-slate-800">
              <h5 className="text-xs font-bold text-slate-900 dark:text-white mb-3">
                Members ({activeConv.members?.length || 0})
              </h5>
              <div className="space-y-2.5 max-h-48 overflow-y-auto">
                {activeConv.members?.map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-semibold text-[10px]">
                        {m.user?.firstName?.slice(0, 1)}
                      </div>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {m.user?.firstName} {m.user?.lastName}
                      </span>
                    </div>
                    <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold uppercase">
                      {m.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Shared Files & Media */}
          <div className="py-4">
            <h5 className="text-xs font-bold text-slate-900 dark:text-white mb-3">Shared Documents & Media</h5>
            {sharedMedia.media.length === 0 && sharedMedia.documents.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No files shared yet</p>
            ) : (
              <div className="space-y-2">
                {sharedMedia.documents.map((doc) => (
                  <a
                    key={doc.id}
                    href={getFileUrl(doc.storagePath)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs"
                  >
                    <FileText className="w-4 h-4 text-purple-600 flex-shrink-0" />
                    <span className="truncate flex-1 text-slate-700 dark:text-slate-300">{doc.fileName}</span>
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: New Direct Chat */}
      {showNewDirectModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Start New Conversation</h3>
              <button onClick={() => setShowNewDirectModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              placeholder="Search by name, department, role..."
              value={contactSearch}
              onChange={(e) => {
                setContactSearch(e.target.value);
                chatService.searchContacts(e.target.value).then((res) => {
                  if (res.success) setContactsList(res.data);
                });
              }}
              className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs text-slate-900 dark:text-white mb-4 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />

            <div className="max-h-72 overflow-y-auto space-y-2 divide-y divide-slate-100 dark:divide-slate-800">
              {contactsList.map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => handleContactSelect(contact.id)}
                  className="pt-2 flex items-center justify-between p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-950/30 cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-xs">
                      {contact.firstName?.slice(0, 1)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {contact.firstName} {contact.lastName}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {contact.employee?.designation?.title || contact.role} • {contact.employee?.department?.name || 'General'}
                      </p>
                    </div>
                  </div>
                  {contact.isCheckedIn ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800">
                      <span className="w-2 h-2 bg-rose-500 rounded-full" />
                      Not Active
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Edit Group / Conversation */}
      {showEditConvModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 border border-slate-200 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Edit Group Details</h3>
              <button onClick={() => setShowEditConvModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateConversation} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Group Name *
                </label>
                <input
                  type="text"
                  placeholder="Group name"
                  value={editConvName}
                  onChange={(e) => setEditConvName(e.target.value)}
                  required
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  placeholder="Group topic or description..."
                  value={editConvDesc}
                  onChange={(e) => setEditConvDesc(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowEditConvModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!editConvName.trim() || isUpdatingConv}
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition shadow-md shadow-purple-600/20"
                >
                  {isUpdatingConv ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Create Group Chat */}
      {showNewGroupModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg p-6 border border-slate-200 dark:border-slate-800 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Create Group Conversation</h3>
              <button onClick={() => setShowNewGroupModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Group Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Project Alpha Team, Finance Department..."
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  required
                  className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Topic or department objective..."
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Add Members ({selectedGroupMembers.length} selected)
                </label>
                <div className="max-h-48 overflow-y-auto space-y-1.5 border border-slate-200 dark:border-slate-800 rounded-xl p-2">
                  {contactsList.map((contact) => {
                    const isSelected = selectedGroupMembers.includes(contact.id);
                    return (
                      <div
                        key={contact.id}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedGroupMembers(selectedGroupMembers.filter((id) => id !== contact.id));
                          } else {
                            setSelectedGroupMembers([...selectedGroupMembers, contact.id]);
                          }
                        }}
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition text-xs ${
                          isSelected ? 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded bg-purple-600 text-white flex items-center justify-center font-bold text-[10px]">
                            {contact.firstName?.slice(0, 1)}
                          </div>
                          <span>
                            {contact.firstName} {contact.lastName} ({contact.role})
                          </span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-purple-600" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNewGroupModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!groupName.trim()}
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition shadow-md shadow-purple-600/20"
                >
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {seenByMsg && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1835] w-full max-w-sm rounded-2xl shadow-xl border border-slate-200 dark:border-[#262447] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#262447] pb-3">
              <div className="flex items-center gap-2">
                <CheckCheck className="w-4 h-4 text-sky-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Message Info</h3>
              </div>
              <button
                type="button"
                onClick={() => setSeenByMsg(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                Close
              </button>
            </div>

            {(() => {
              const explicitReaders = seenByMsg.readBy || seenByMsg.reads || seenByMsg.seenBy || [];
              const memberReaders = (activeConv?.members || []).filter(
                (m) =>
                  (m.userId || m.user?.id) !== seenByMsg.senderId &&
                  m.lastReadAt &&
                  new Date(m.lastReadAt) >= new Date(seenByMsg.createdAt)
              );
              const readers = explicitReaders.length > 0 ? explicitReaders : memberReaders;
              const readerIds = new Set(readers.map((r) => r.userId || r.user?.id || r.id));
              const recipients = (activeConv?.members || [])
                .map((m) => m.user || m)
                .filter((u) => (u.id || u.userId) !== user?.id);
              const pending = recipients.filter((u) => !readerIds.has(u.id || u.userId));

              return (
                <div className="space-y-4 max-h-72 overflow-y-auto text-xs">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Seen By ({readers.length})
                    </p>
                    {readers.length === 0 ? (
                      <p className="text-slate-400 italic">Not seen by anyone yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {readers.map((r, i) => {
                          const u = r.user || r;
                          const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.name || 'Member';
                          return (
                            <div key={r.id || i} className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-[10px]">
                                  {name.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-slate-800 dark:text-white">{name}</div>
                                  {u.role && <div className="text-[10px] text-slate-400">{u.role}</div>}
                                </div>
                              </div>
                              <span className="text-[10px] text-slate-400">
                                {r.readAt || r.seenAt ? new Date(r.readAt || r.seenAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Seen'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {pending.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Pending ({pending.length})
                      </p>
                      <div className="space-y-2">
                        {pending.map((u, i) => {
                          const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.name || 'Member';
                          return (
                            <div key={u.id || u.userId || i} className="flex items-center justify-between opacity-75">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-[10px]">
                                  {name.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-slate-700 dark:text-slate-200">{name}</div>
                                  {u.role && <div className="text-[10px] text-slate-400">{u.role}</div>}
                                </div>
                              </div>
                              <span className="text-[10px] text-slate-400">Not seen yet</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
      {reactionDetailsMsg && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1835] w-full max-w-sm rounded-2xl shadow-xl border border-slate-200 dark:border-[#262447] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#262447] pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Reactions ({reactionDetailsMsg.reactions?.length || 0})
              </h3>
              <button
                type="button"
                onClick={() => setReactionDetailsMsg(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                Close
              </button>
            </div>
            <div className="space-y-2.5 max-h-64 overflow-y-auto text-xs">
              {(reactionDetailsMsg.reactions || []).map((r, i) => {
                const u = r.user || {};
                const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.name || 'Member';
                return (
                  <div key={r.id || i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-[10px]">
                        {name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-white">{name}</div>
                        {u.role && <div className="text-[10px] text-slate-400">{u.role}</div>}
                      </div>
                    </div>
                    <span className="text-base">{r.emoji}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {showPollModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-[#E8E8EF] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0EDF5] pb-3">
              <h3 className="text-sm font-bold text-[#171725]">Create Poll</h3>
              <button type="button" onClick={() => setShowPollModal(false)} className="text-xs text-[#737487]">Close</button>
            </div>
            <input
              type="text"
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="Ask a question..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8E8EF] focus:outline-none focus:ring-2 focus:ring-[#873CE8]"
            />
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {pollOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...pollOptions];
                      next[idx] = e.target.value;
                      setPollOptions(next);
                    }}
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-[#E8E8EF] focus:outline-none focus:ring-2 focus:ring-[#873CE8]"
                  />
                  {pollOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setPollOptions((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-xs text-[#DC2626] px-1.5"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {pollOptions.length < 8 && (
                <button
                  type="button"
                  onClick={() => setPollOptions((prev) => [...prev, ''])}
                  className="text-xs font-semibold text-[#873CE8] hover:underline"
                >
                  + Add Option
                </button>
              )}
            </div>
            <div className="flex items-center gap-4 text-xs text-[#737487]">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={pollMulti} onChange={(e) => setPollMulti(e.target.checked)} />
                <span>Multiple choice</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={pollAnon} onChange={(e) => setPollAnon(e.target.checked)} />
                <span>Anonymous</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowPollModal(false)} className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#E8E8EF] text-[#737487]">
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const cleanOpts = pollOptions.map((o) => o.trim()).filter(Boolean);
                  if (!pollQuestion.trim() || cleanOpts.length < 2) return;
                  const payload = JSON.stringify({
                    question: pollQuestion.trim(),
                    options: cleanOpts,
                    multi: pollMulti,
                    anon: pollAnon
                  });
                  await chatService.sendMessage(activeConvId, {
                    content: `[POLL]${payload}`,
                    type: 'TEXT'
                  });
                  setShowPollModal(false);
                  setPollQuestion('');
                  setPollOptions(['', '']);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#873CE8] hover:bg-[#6D28D9] text-white"
              >
                Create Poll
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
