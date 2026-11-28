import api from './api';

export const chatService = {
  // Get all conversations with optional filter/search
  getConversations: async (params = {}) => {
    const res = await api.get('/chat/conversations', { params });
    return res.data;
  },

  // Start or get 1-to-1 direct conversation
  getOrCreateDirect: async (targetUserId) => {
    const res = await api.post('/chat/conversations/direct', { targetUserId });
    return res.data;
  },

  // Create group chat
  createGroup: async (groupData) => {
    const res = await api.post('/chat/conversations/group', groupData);
    return res.data;
  },

  // Get single conversation details
  getConversation: async (id) => {
    const res = await api.get(`/chat/conversations/${id}`);
    return res.data;
  },

  // Update conversation (edit group details)
  updateConversation: async (id, data) => {
    const res = await api.put(`/chat/conversations/${id}`, data);
    return res.data;
  },

  // Delete conversation (direct or group)
  deleteConversation: async (id) => {
    const res = await api.delete(`/chat/conversations/${id}`);
    return res.data;
  },

  // Clear messages in conversation
  clearConversation: async (id) => {
    const res = await api.post(`/chat/conversations/${id}/clear`);
    return res.data;
  },

  // Get messages for a conversation
  getMessages: async (id, params = {}) => {
    const res = await api.get(`/chat/conversations/${id}/messages`, { params });
    return res.data;
  },

  // Send message
  sendMessage: async (id, payload) => {
    const res = await api.post(`/chat/conversations/${id}/messages`, payload);
    return res.data;
  },

  // Mark conversation read
  markAsRead: async (id) => {
    const res = await api.post(`/chat/conversations/${id}/read`);
    return res.data;
  },

  // Toggle emoji reaction
  toggleReaction: async (messageId, emoji) => {
    const res = await api.post(`/chat/messages/${messageId}/reaction`, { emoji });
    return res.data;
  },

  // Toggle pin
  togglePin: async (conversationId, messageId) => {
    const res = await api.post(`/chat/conversations/${conversationId}/pin/${messageId}`);
    return res.data;
  },

  // Edit message
  editMessage: async (messageId, content) => {
    const res = await api.put(`/chat/messages/${messageId}`, { content });
    return res.data;
  },

  // Delete message
  deleteMessage: async (messageId) => {
    const res = await api.delete(`/chat/messages/${messageId}`);
    return res.data;
  },

  // Search contacts across org
  searchContacts: async (q) => {
    const res = await api.get('/chat/contacts', { params: { q } });
    return res.data;
  },

  // Get shared media & documents
  getSharedMedia: async (id) => {
    const res = await api.get(`/chat/conversations/${id}/media`);
    return res.data;
  },

  // Upload attachment or audio voice recording
  uploadAttachment: async (formData) => {
    const res = await api.post('/chat/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  }
};
