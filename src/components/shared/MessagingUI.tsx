'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Message, Profile } from '@/types';
import { formatDateTime, getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';

interface MessagingUIProps {
  currentUser: Profile;
  contacts: Profile[];
}

export default function MessagingUI({ currentUser, contacts }: MessagingUIProps) {
  const [selectedContact, setSelectedContact] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [newMessage, setNewMessage] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    const fetchUnreadCounts = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('sender_id')
        .eq('receiver_id', currentUser.id)
        .eq('is_read', false);

      if (!error && data) {
        const counts: Record<string, number> = {};
        data.forEach((msg: any) => {
          counts[msg.sender_id] = (counts[msg.sender_id] || 0) + 1;
        });
        setUnreadCounts(counts);
      }
    };

    fetchUnreadCounts();
  }, [currentUser.id]);

  useEffect(() => {
    if (selectedContact) {
      loadMessages(selectedContact.id);
      // Clear unread count for the selected contact
      setUnreadCounts(prev => {
        const newCounts = { ...prev };
        delete newCounts[selectedContact.id];
        return newCounts;
      });
    }
  }, [selectedContact]);

  useEffect(() => {
    if (!currentUser.id) return;

    console.log(`Subscribing to all messages for user: ${currentUser.id}`);
    
    // Subscribe to all changes in the messages table
    // RLS will ensure we only receive changes for messages we are involved in
    const channel = supabase
      .channel('realtime_messages_v2')
      .on(
        'postgres_changes',
        {
          event: '*', // Listen to INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          console.log('Realtime message update:', payload);
          
          if (payload.eventType === 'INSERT') {
            const newMessage = payload.new as Message;
            
            // Only handle if message involves current user
            if (newMessage.sender_id !== currentUser.id && newMessage.receiver_id !== currentUser.id) return;

            // Handle incoming message
            if (newMessage.receiver_id === currentUser.id) {
              const sender = contacts.find(c => c.id === newMessage.sender_id);
              toast.success(`New message from ${sender?.full_name || 'someone'}: ${newMessage.content.substring(0, 30)}...`, {
                duration: 4000,
                position: 'top-right',
              });

              // Update unread counts if not current chat
              if (!selectedContact || newMessage.sender_id !== selectedContact.id) {
                setUnreadCounts(prev => ({
                  ...prev,
                  [newMessage.sender_id]: (prev[newMessage.sender_id] || 0) + 1
                }));
              }
            }

            // Update messages list if it belongs to current active chat
            const otherPartyId = newMessage.sender_id === currentUser.id ? newMessage.receiver_id : newMessage.sender_id;
            if (selectedContact && otherPartyId === selectedContact.id) {
              setMessages(prev => {
                // Prevent duplicate messages (e.g. if sender also appends optimistically)
                if (prev.some(m => m.id === newMessage.id)) return prev;
                return [...prev, newMessage];
              });

              // If it's an incoming message in the active chat, mark it as read
              if (newMessage.receiver_id === currentUser.id) {
                supabase
                  .from('messages')
                  .update({ is_read: true })
                  .eq('id', newMessage.id)
                  .then();
              }
            }
          } 
          else if (payload.eventType === 'UPDATE') {
            const updatedMessage = payload.new as Message;
            setMessages(prev => prev.map(m => m.id === updatedMessage.id ? updatedMessage : m));
            
            // If message was marked as read, update unread counts
            if (updatedMessage.is_read && payload.old && !payload.old.is_read) {
              setUnreadCounts(prev => {
                const newCounts = { ...prev };
                const senderId = updatedMessage.sender_id;
                if (newCounts[senderId] > 0) {
                  newCounts[senderId] -= 1;
                  if (newCounts[senderId] === 0) delete newCounts[senderId];
                }
                return newCounts;
              });
            }
          } 
          else if (payload.eventType === 'DELETE') {
            setMessages(prev => prev.filter(m => m.id !== payload.old.id));
          }
        }
      )
      .subscribe((status) => {
        console.log(`Realtime subscription status: ${status}`);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedContact, currentUser.id, contacts, supabase]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = async (contactId: string) => {
    setLoading(true);
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(
        `and(sender_id.eq.${currentUser.id},receiver_id.eq.${contactId}),and(sender_id.eq.${contactId},receiver_id.eq.${currentUser.id})`
      )
      .order('created_at', { ascending: true });

    if (data) {
      setMessages(data as Message[]);
    } else {
      setMessages([]);
    }

    // Mark as read
    await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('receiver_id', currentUser.id)
      .eq('sender_id', contactId)
      .eq('is_read', false); // Only update unread ones

    setLoading(false);
  };

  const deleteMessage = async (messageId: string) => {
    const res = await fetch('/api/messages/delete', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId }),
    });

    if (res.ok) {
      setMessages(prev => prev.filter(m => m.id !== messageId));
      toast.success('Message deleted');
    } else {
      toast.error('Failed to delete message');
    }
  };

  const startEditing = (msg: Message) => {
    setEditingMessageId(msg.id);
    setEditContent(msg.content);
  };

  const updateMessage = async (messageId: string) => {
    if (!editContent.trim()) return;
    const res = await fetch('/api/messages/update', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId, content: editContent.trim() }),
    });

    if (res.ok) {
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, content: editContent.trim() } : m));
      setEditingMessageId(null);
      toast.success('Message updated');
    } else {
      toast.error('Failed to update message');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedContact) return;
    setSending(true);

    const { error } = await supabase.from('messages').insert({
      sender_id: currentUser.id,
      receiver_id: selectedContact.id,
      content: newMessage.trim(),
    });

    if (error) {
      toast.error('Failed to send message');
      console.error('Send error:', error);
    } else {
      setNewMessage('');
      // Realtime listener will handle adding the message to state
    }
    setSending(false);
  };

  const roleColors: Record<string, string> = {
    admin: 'bg-purple-100 text-purple-600',
    employee: 'bg-blue-100 text-blue-600',
    client: 'bg-green-100 text-green-600',
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex overflow-hidden" style={{ height: '600px' }}>
      {/* Contacts list */}
      <div className="w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-display font-semibold text-gray-900 text-sm">Messages</h3>
          <p className="text-xs text-gray-400 mt-0.5">{contacts.length} contacts</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {contacts.length === 0 ? (
            <div className="p-6 text-center text-gray-400 text-sm">No contacts available</div>
          ) : (
            contacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => setSelectedContact(contact)}
                className={`w-full text-left p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b border-gray-50 ${
                  selectedContact?.id === contact.id ? 'bg-indigo-50 border-l-2 border-l-indigo-500' : ''
                }`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${roleColors[contact.role]}`}>
                  {getInitials(contact.full_name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-gray-900 truncate">{contact.full_name}</div>
                    {unreadCounts[contact.id] > 0 && (
                      <span className="flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400 capitalize">{contact.role}</div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedContact ? (
          <>
            {/* Chat header */}
            <div className="p-4 border-b border-gray-100 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${roleColors[selectedContact.role]}`}>
                {getInitials(selectedContact.full_name)}
              </div>
              <div>
                <div className="font-medium text-gray-900 text-sm">{selectedContact.full_name}</div>
                <div className="text-xs text-gray-400 capitalize">{selectedContact.role}</div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-3">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <p className="text-sm">No messages yet. Say hello!</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender_id === currentUser.id;
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} group`}>
                      <div className={`max-w-xs lg:max-w-sm rounded-2xl px-4 py-2.5 relative ${
                        isMine
                          ? 'bg-indigo-600 text-white rounded-br-sm'
                          : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                      }`}>
                        {isMine && !editingMessageId && (
                          <div className="absolute -left-16 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                            <button 
                              onClick={() => startEditing(msg)}
                              className="p-1 text-gray-300 hover:text-indigo-500"
                              title="Edit message"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            </button>
                            <button 
                              onClick={() => deleteMessage(msg.id)}
                              className="p-1 text-gray-300 hover:text-red-500"
                              title="Delete message"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                          </div>
                        )}
                        
                        {editingMessageId === msg.id ? (
                          <div className="space-y-2 min-w-[200px]">
                            <textarea
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="w-full bg-indigo-500 border border-indigo-400 text-white rounded p-2 text-sm focus:outline-none"
                              autoFocus
                            />
                            <div className="flex justify-end gap-2">
                              <button onClick={() => setEditingMessageId(null)} className="text-[10px] text-indigo-200 hover:text-white">Cancel</button>
                              <button onClick={() => updateMessage(msg.id)} className="text-[10px] bg-white text-indigo-600 px-2 py-0.5 rounded font-bold">Save</button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="text-sm leading-relaxed">{msg.content}</p>
                            <p className={`text-xs mt-1 ${isMine ? 'text-indigo-200' : 'text-gray-400'}`}>
                              {formatDateTime(msg.created_at)}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim()}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-xl transition-colors flex items-center gap-2"
                >
                  {sending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="22" y1="2" x2="11" y2="13" strokeLinecap="round"/>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-4">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <p className="font-medium text-gray-500">Select a contact to start messaging</p>
            <p className="text-sm mt-1">Choose from the list on the left</p>
          </div>
        )}
      </div>
    </div>
  );
}