import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  X, 
  Search, 
  Send, 
  ArrowLeft, 
  CheckCheck, 
  User, 
  Smile, 
  Paperclip, 
  Phone, 
  Video,
  Loader2,
  Trash2,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';
import { FileAttachment, Attachment } from './FileAttachment';
import { FilePreviewModal } from './FilePreviewModal';

interface Message {
  id: string;
  sender: 'me' | 'other';
  senderId?: string;
  senderName?: string;
  content: string;
  timestamp: string;
  createdAt: string;
  attachments?: Attachment[];
}

interface Conversation {
  id: string;
  name: string;
  role: string;
  initials: string;
  avatarColor: string;
  status: 'online' | 'offline' | 'away';
  messages: Message[];
}

interface InternalChatProps {
  onClose: () => void;
}

// Conversation list animation definitions
const listContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05
    }
  }
};

const listItemVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.97 },
  show: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { 
      type: "spring", 
      stiffness: 350, 
      damping: 26 
    }
  }
};

// Message bubble animation definitions
const messageBubbleVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.92 },
  show: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { 
      type: "spring", 
      stiffness: 450, 
      damping: 28,
      mass: 0.85
    }
  }
};

export const InternalChat: React.FC<InternalChatProps> = ({ onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Search query
  const [searchQuery, setSearchQuery] = useState('');
  
  // Selection
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  
  // Message input and attachments state
  const [inputText, setInputText] = useState('');
  const [stagedFiles, setStagedFiles] = useState<Attachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Conversations storage
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  // Preview modals
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // Fetch current conversations list from the API server
  const fetchConversations = async (isQuiet = false) => {
    try {
      const res = await api.get('/chat/conversations');
      setConversations(res.data);
    } catch (err) {
      console.error('Error fetching conversations from backend:', err);
    } finally {
      if (!isQuiet) {
        setLoading(false);
      }
    }
  };

  // Poll server for new chats/messages every 4 seconds
  useEffect(() => {
    fetchConversations();
    const pollInterval = setInterval(() => {
      fetchConversations(true);
    }, 4000);

    return () => clearInterval(pollInterval);
  }, []);

  // Dismiss popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        const target = event.target as HTMLElement;
        if (!target.closest('.chat-toggle-btn')) {
          onClose();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  // Handle scrolling to bottom when message log length edits or covers
  useEffect(() => {
    if (selectedConvId && messagesEndRef.current) {
      const timer = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [selectedConvId, conversations]);

  // File Picker selector handler
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 20MB Size Constraint check
    const sizeCap = 20 * 1024 * 1024;
    if (file.size > sizeCap) {
      setErrorMsg('Kích thước tệp đính kèm vượt quá giới hạn 20MB.');
      return;
    }

    // Ext constraint check
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.docx', '.xlsx', '.zip', '.txt', '.doc', '.xls', '.ppt', '.pptx'];
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setErrorMsg('Định dạng tệp không được hỗ trợ. Chỉ hỗ trợ ảnh, văn bản hoặc tài liệu văn phòng.');
      return;
    }

    try {
      setIsUploading(true);
      setErrorMsg('');

      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post('/chat/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setStagedFiles(prev => [...prev, res.data]);
    } catch (uploadErr: any) {
      console.error('Lỗi tải file lên:', uploadErr);
      setErrorMsg(uploadErr.response?.data?.error || 'Không thể tải file lên server.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Remove individual staged file
  const handleRemoveStagedFile = (id: string) => {
    setStagedFiles(prev => prev.filter(f => f.id !== id));
  };

  // Message dispatcher trigger
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!inputText.trim() && stagedFiles.length === 0) || !selectedConvId) return;

    try {
      const payload = {
        conversationId: selectedConvId,
        content: inputText.trim(),
        attachmentIds: stagedFiles.map(f => f.id)
      };

      // Reset UI instantly
      setInputText('');
      setStagedFiles([]);
      setErrorMsg('');

      await api.post('/chat/messages', payload);
      
      // Quiet reload
      await fetchConversations(true);
    } catch (sendErr: any) {
      console.error('Lỗi gửi tin nhắn:', sendErr);
      setErrorMsg('Không thể gửi tin nhắn. Vui lòng kết nối lại.');
    }
  };

  const handleTriggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleOpenPreviewImage = (url: string) => {
    setPreviewImageUrl(url);
    setShowPreviewModal(true);
  };

  const activeConv = conversations.find(c => c.id === selectedConvId);
  const filteredConversations = conversations.filter(conv => 
    conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="internal-chat-widget">
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, y: 15, scale: 0.93, originY: 0, originX: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.93, transition: { duration: 0.18 } }}
        transition={{ type: "spring", stiffness: 380, damping: 28, mass: 0.9 }}
        className="absolute top-16 right-0 w-[360px] h-[510px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-40 flex flex-col overflow-hidden text-slate-800 dark:text-slate-200"
      >
        <AnimatePresence mode="wait">
          {!selectedConvId ? (
            /* CONVERSATIONS LIST SCREEN */
            <motion.div 
              key="list-screen"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ type: "tween", ease: "easeInOut", duration: 0.22 }}
              className="flex flex-col h-full"
            >
              {/* Header */}
              <div className="px-4 py-3.5 border-b border-slate-150 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <motion.div 
                    className="relative p-1.5 bg-[#0097A7]/10 dark:bg-[#0097A7]/20 rounded-lg text-[#0097A7]"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <MessageSquare size={16} />
                  </motion.div>
                  <div>
                    <h3 className="text-sm font-extrabold tracking-tight dark:text-white">Chat Đồng Nghiệp</h3>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono font-bold uppercase tracking-wider">
                        Internal Network Active
                      </span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Colleague Search Filter */}
              <div className="p-3 border-b border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950">
                <div className="relative flex items-center bg-slate-100 dark:bg-slate-900 rounded-xl px-3 py-1.5 border border-transparent focus-within:border-[#0097A7] dark:focus-within:border-[#0097A7] transition-all duration-200">
                  <Search size={14} className="text-slate-400 mr-2" />
                  <input
                    type="text"
                    placeholder="Tìm đồng nghiệp..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-xs outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                  />
                  <AnimatePresence>
                    {searchQuery && (
                      <motion.button 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={() => setSearchQuery('')} 
                        className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X size={12} />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* List Body with styled scrollbar and stagger entry */}
              <motion.div 
                variants={listContainerVariants}
                initial="hidden"
                animate="show"
                className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-900 scrollbar-thin"
              >
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                    <Loader2 size={24} className="animate-spin text-[#0097A7] mb-2" />
                    <span className="text-xs font-mono">Loading colleagues log...</span>
                  </div>
                ) : filteredConversations.length > 0 ? (
                  filteredConversations.map((conv) => {
                    const lastMsg = conv.messages[conv.messages.length - 1];
                    const hasMessages = conv.messages.length > 0;

                    return (
                      <motion.button
                        variants={listItemVariants}
                        whileHover={{ 
                          x: 4, 
                          backgroundColor: "rgba(0, 151, 167, 0.04)" 
                        }}
                        whileTap={{ scale: 0.995 }}
                        key={conv.id}
                        onClick={() => setSelectedConvId(conv.id)}
                        className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left border-transparent transition-colors duration-150 cursor-pointer relative group"
                      >
                        {/* Avatar */}
                        <div className="relative flex-shrink-0">
                          <div className={`w-10 h-10 rounded-full font-bold text-xs tracking-wider flex items-center justify-center shadow-inner ${conv.avatarColor}`}>
                            {conv.initials}
                          </div>
                          {/* Status Light indicator */}
                          <span className={`absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-950 ${
                            conv.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'
                          }`} />
                        </div>

                        {/* Info and Last message snippet */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between mb-0.5">
                            <span className="font-bold text-[13px] text-slate-900 dark:text-white truncate group-hover:text-[#0097A7] dark:group-hover:text-teal-400 transition-colors duration-150">
                              {conv.name}
                            </span>
                            {hasMessages && (
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                                {lastMsg.timestamp}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-semibold text-[#0097A7] dark:text-teal-450 mb-1 leading-none uppercase tracking-wide">
                            {conv.role}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-450 truncate pr-4">
                            {hasMessages ? (
                              lastMsg.sender === 'me' 
                                ? `Bạn: ${lastMsg.content || lastMsg.attachments?.[0]?.fileName || 'đã gửi file'}` 
                                : `${lastMsg.content || lastMsg.attachments?.[0]?.fileName || 'đã gửi file'}`
                            ) : (
                              'Chưa có tin nhắn'
                            )}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })
                ) : (
                  <div className="py-20 text-center text-slate-400 dark:text-slate-500">
                    <User size={24} className="mx-auto mb-2 opacity-50" />
                    <p className="text-xs font-medium">Không tìm thấy nhân viên này</p>
                  </div>
                )}
              </motion.div>

              {/* Bottom info banner */}
              <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-900 bg-slate-50 dark:bg-slate-900/20 text-center text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wide uppercase">
                Chỉ xem nội bộ • Bảo mật & Phân quyền
              </div>
            </motion.div>
          ) : (
            /* CONVERSATION VIEW SCREEN */
            <motion.div 
              key="chat-screen"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ type: "tween", ease: "easeInOut", duration: 0.22 }}
              className="flex flex-col h-full"
            >
              {/* Header section with back button and coworker status info */}
              <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-between">
                <div className="flex items-center gap-2 max-w-[70%]">
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setSelectedConvId(null)}
                    className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
                    title="Quay lại danh sách"
                  >
                    <ArrowLeft size={16} />
                  </motion.button>
                  
                  {/* Employee details */}
                  <div className="flex items-center gap-2 truncate">
                    <div className={`w-8.5 h-8.5 rounded-full font-bold text-xs tracking-wider flex-shrink-0 flex items-center justify-center shadow-sm ${activeConv?.avatarColor}`}>
                      {activeConv?.initials}
                    </div>
                    <div className="truncate text-left">
                      <h4 className="text-xs font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                        {activeConv?.name}
                      </h4>
                      <span className="text-[9.5px] font-bold text-slate-450 dark:text-slate-500 font-mono uppercase tracking-wider block mt-1">
                        {activeConv?.role}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Header actions (Call, Video, Close X) */}
                <div className="flex items-center gap-1.5">
                  <button className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-not-allowed" title="Chức năng đang phát triển">
                    <Phone size={13} />
                  </button>
                  <button className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-not-allowed" title="Chức năng đang phát triển">
                    <Video size={13} />
                  </button>
                  <button 
                    onClick={onClose}
                    className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Chat Messages Log list (animated on scroll and stagger) */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 bg-slate-50/50 dark:bg-slate-950/20 scrollbar-thin">
                {activeConv?.messages.map((msg) => {
                  const isMe = msg.sender === 'me';
                  return (
                    <motion.div 
                      key={msg.id}
                      variants={messageBubbleVariants}
                      initial="hidden"
                      animate="show"
                      layout
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMe && (
                        <div className={`w-6.5 h-6.5 rounded-full text-[9px] font-black mr-1.5 self-end flex-shrink-0 flex items-center justify-center shadow-inner ${activeConv?.avatarColor}`}>
                          {activeConv?.initials}
                        </div>
                      )}
                      
                      <div className="max-w-[78%] flex flex-col">
                        {/* Text Content */}
                        {msg.content && (
                          <motion.div 
                            whileHover={{ scale: 1.01 }}
                            transition={{ duration: 0.1 }}
                            className={`px-3 py-2 rounded-2xl text-xs leading-relaxed shadow-sm tracking-wide break-words text-left ${
                              isMe 
                                ? 'bg-[#0097A7] text-white rounded-br-none font-medium' 
                                : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/50 dark:border-slate-800/80 rounded-bl-none'
                            }`}
                          >
                            {msg.content}
                          </motion.div>
                        )}

                        {/* Rendering attached files list */}
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mt-1.5 space-y-1.5">
                            {msg.attachments.map((att) => (
                              <FileAttachment 
                                key={att.id} 
                                attachment={att} 
                                onPreviewImage={handleOpenPreviewImage} 
                              />
                            ))}
                          </div>
                        )}

                        {/* Message Timestamp */}
                        <span className={`text-[9.5px] font-mono text-slate-400 dark:text-slate-500 mt-1 px-1 flex items-center gap-1 ${isMe ? 'self-end justify-end' : 'self-start'}`}>
                          {msg.timestamp}
                          {isMe && (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.5 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.1 }}
                            >
                              <CheckCheck size={11} className="text-[#0097A7] dark:text-teal-400 inline" />
                            </motion.span>
                          )}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Staged files bar (mini preview) */}
              {stagedFiles.length > 0 && (
                <div className="px-3.5 py-2 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/50 flex flex-wrap gap-2 items-center">
                  {stagedFiles.map((file) => (
                    <div key={file.id} className="flex items-center gap-1.5 p-1 px-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] shadow-sm max-w-[150px]">
                      <span className="truncate flex-1 font-bold dark:text-slate-200">{file.fileName}</span>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveStagedFile(file.id)}
                        className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-rose-500 rounded cursor-pointer"
                        title="Hủy tệp đính kèm"
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Micro diagnostic error notifications bar */}
              {errorMsg && (
                <div className="px-3 py-1.5 bg-rose-500/10 border-t border-rose-500/20 text-rose-500 text-[10px] font-medium flex items-center gap-1.5">
                  <AlertCircle size={12} className="shrink-0" />
                  <span>{errorMsg}</span>
                  <button type="button" onClick={() => setErrorMsg('')} className="ml-auto text-rose-400 hover:text-rose-600 font-bold cursor-pointer text-xs p-0.5">×</button>
                </div>
              )}

              {/* Message input bar */}
              <form 
                onSubmit={handleSendMessage}
                className="p-3 border-t border-slate-150 dark:border-slate-800/80 bg-white dark:bg-slate-950 flex items-center gap-2"
              >
                {/* Hidden File select element */}
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  className="hidden"
                  accept=".jpg,.jpeg,.png,.gif,.pdf,.docx,.xlsx,.zip,.txt,.doc,.xls,.ppt,.pptx"
                />

                <button 
                  type="button" 
                  onClick={handleTriggerFilePicker}
                  disabled={isUploading}
                  className={`p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg cursor-pointer transition-colors ${
                    isUploading ? 'text-[#0097A7] dark:text-teal-400 animate-pulse' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                  title="Đính kèm file (Tối đa 20MB)"
                >
                  {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Paperclip size={14} />}
                </button>
                
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Nhập tin nhắn..."
                  disabled={isUploading}
                  className="flex-1 bg-slate-100 dark:bg-slate-900 rounded-full px-4 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none border border-transparent focus:border-[#0097A7]/50 focus:ring-1 focus:ring-[#0097A7]/30 transition-all duration-200"
                />

                <button 
                  type="button" 
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg cursor-pointer transition-colors"
                  title="Icon cảm xúc"
                >
                  <Smile size={14} />
                </button>

                <motion.button
                  type="submit"
                  disabled={isUploading || (!inputText.trim() && stagedFiles.length === 0)}
                  whileHover={inputText.trim() || stagedFiles.length > 0 ? { scale: 1.05 } : {}}
                  whileTap={inputText.trim() || stagedFiles.length > 0 ? { scale: 0.95 } : {}}
                  className={`p-2.5 rounded-full transition-all flex items-center justify-center ${
                    (inputText.trim() || stagedFiles.length > 0) && !isUploading
                      ? 'bg-[#0097A7] text-white cursor-pointer shadow-md' 
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Send size={12} />
                </motion.button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* File image preview fullsize overlay modal */}
      <FilePreviewModal 
        isOpen={showPreviewModal} 
        onClose={() => {
          setShowPreviewModal(false);
          setPreviewImageUrl(null);
        }} 
        imageUrl={previewImageUrl} 
      />
    </div>
  );
};
