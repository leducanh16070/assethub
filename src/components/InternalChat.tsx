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
  Video
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'me' | 'other';
  text: string;
  timestamp: string;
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
  
  // State for search query in conversations list
  const [searchQuery, setSearchQuery] = useState('');
  
  // Selected conversation ID. If null, show conversation list
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  
  // Input text for new message
  const [inputText, setInputText] = useState('');

  // Local storage / State for mock conversation data
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem('assethub_chat_conversations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading conversations', e);
      }
    }
    
    // Default initial mock data
    return [
      {
        id: 'huy-nguyen',
        name: 'Huy Nguyễn',
        role: 'Senior Partner',
        initials: 'HN',
        avatarColor: 'bg-indigo-500 text-indigo-100',
        status: 'online',
        messages: [
          {
            id: 'hn-1',
            sender: 'other',
            text: 'Chào Cường, báo cáo AUM của danh mục bđs Thảo Điền đã hoàn thành chưa?',
            timestamp: '09:15'
          },
          {
            id: 'hn-2',
            sender: 'me',
            text: 'Em đang đối soát số liệu lần cuối với bên ngân hàng giám sát, khoảng 10h em gửi anh ạ.',
            timestamp: '09:20'
          },
          {
            id: 'hn-3',
            sender: 'other',
            text: 'Ok em, làm kỹ nhé. Cần trình Ban Giám đốc trong buổi họp chiều nay.',
            timestamp: '09:22'
          }
        ]
      },
      {
        id: 'minh-hoang',
        name: 'Minh Hoàng',
        role: 'Asset Manager',
        initials: 'MH',
        avatarColor: 'bg-emerald-500 text-emerald-100',
        status: 'online',
        messages: [
          {
            id: 'mh-1',
            sender: 'other',
            text: 'Có biến động lớn về giá dầu quốc tế, quỹ năng lượng cần điều chỉnh tỷ trọng đầu tư không sếp?',
            timestamp: 'Hôm qua 15:30'
          },
          {
            id: 'mh-2',
            sender: 'me',
            text: 'Cứ giữ nguyên tỷ trọng hiện tại em ạ. Theo dõi sát mốc kháng cự $78/thùng rồi báo cáo thêm.',
            timestamp: 'Hôm qua 15:45'
          },
          {
            id: 'mh-3',
            sender: 'other',
            text: 'Rõ thưa anh! Để em tổng hợp báo cáo kỹ thuật vào cuối phiên.',
            timestamp: 'Hôm qua 16:00'
          }
        ]
      },
      {
        id: 'anh-nguyen',
        name: 'Anh Nguyễn',
        role: 'Analyst',
        initials: 'AN',
        avatarColor: 'bg-amber-500 text-amber-100',
        status: 'away',
        messages: [
          {
            id: 'an-1',
            sender: 'other',
            text: 'Anh kiểm tra thư mục Risk Center trên Vault giúp em với, em vừa upload phương án phòng ngừa rủi ro khoản vay VPBank.',
            timestamp: 'Hôm qua 10:10'
          },
          {
            id: 'an-2',
            sender: 'me',
            text: 'Đã thấy. Để chiều anh duyệt qua rồi phản hồi chi tiết.',
            timestamp: 'Hôm qua 10:15'
          },
          {
            id: 'an-3',
            sender: 'other',
            text: 'Dạ vâng, em cảm ơn anh rất nhiều ạ.',
            timestamp: 'Hôm qua 10:16'
          }
        ]
      }
    ] as Conversation[];
  });

  // Save to localStorage whenever conversations update
  useEffect(() => {
    localStorage.setItem('assethub_chat_conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Click outside listener to dismiss popup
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

  // Scroll to bottom when a conversation detail is opened or receiving new message
  useEffect(() => {
    if (selectedConvId && messagesEndRef.current) {
      // Use setTimeout to ensure DOM is fully updated before scrolling on next tick
      const timer = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [selectedConvId, conversations]);

  // Handle message sending
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !selectedConvId) return;

    const now = new Date();
    const formattedTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newMessage: Message = {
      id: `${selectedConvId}-${Date.now()}`,
      sender: 'me',
      text: inputText.trim(),
      timestamp: formattedTime
    };

    setConversations(prev => 
      prev.map(conv => {
        if (conv.id === selectedConvId) {
          return {
            ...conv,
            messages: [...conv.messages, newMessage]
          };
        }
        return conv;
      })
    );

    setInputText('');

    // Simulated automatic response after 1.5 seconds for interactive realistic feel
    setTimeout(() => {
      triggerCoworkerReply(selectedConvId);
    }, 1500);
  };

  // Automated responses depending on colleague
  const triggerCoworkerReply = (convId: string) => {
    const replies: Record<string, string[]> = {
      'huy-nguyen': [
        'Duyệt em nhé! Cần điều gì hỗ trợ cứ báo ngay.',
        'Tuyển tập tài liệu rất chi tiết, cảm ơn năng suất làm việc của em.',
        'Ok anh đã ký nhận hồ sơ trực tuyến rồi.'
      ],
      'minh-hoang': [
        'Vâng sếp, dầu đang hồi nhẹ rồi anh ạ.',
        'Em bám sát bảng phân phối tài sản, cập nhật tức thì khi có biến động.',
        'Dạ em đã đưa danh mục về vị thế phòng thủ an toàn.'
      ],
      'anh-nguyen': [
        'Dạ vâng anh, em lót dép hóng phản hồi từ anh ạ.',
        'Dạ em cảm ơn, em vừa update thêm phụ lục 2 nữa ạ.',
        'Rõ ạ, chúc anh buổi chiều tốt lành!'
      ]
    };

    const convReplies = replies[convId] || ['Đã hiểu thưa anh.', 'Cảm ơn sếp!', 'Ok, em đã nhận được thông tin.'];
    const randomReply = convReplies[Math.floor(Math.random() * convReplies.length)];
    
    const now = new Date();
    const formattedTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const automatedMessage: Message = {
      id: `${convId}-reply-${Date.now()}`,
      sender: 'other',
      text: randomReply,
      timestamp: formattedTime
    };

    setConversations(prev => {
      return prev.map(conv => {
        if (conv.id === convId) {
          // Check if there's already been an auto reply recently
          const lastMsg = conv.messages[conv.messages.length - 1];
          if (lastMsg && lastMsg.sender === 'other' && lastMsg.text === randomReply) {
            return conv;
          }
          return {
            ...conv,
            messages: [...conv.messages, automatedMessage]
          };
        }
        return conv;
      });
    });
  };

  const activeConv = conversations.find(c => c.id === selectedConvId);
  const filteredConversations = conversations.filter(conv => 
    conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 15, scale: 0.93, originY: 0, originX: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.93, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 380, damping: 28, mass: 0.9 }}
      className="absolute top-16 right-0 w-[360px] h-[480px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 flex flex-col overflow-hidden text-slate-800 dark:text-slate-200"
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
              {filteredConversations.length > 0 ? (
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
                          conv.status === 'online' ? 'bg-emerald-500' : conv.status === 'away' ? 'bg-amber-400' : 'bg-slate-400'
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
                        <div className="text-[11px] font-medium text-[#0097A7] dark:text-teal-500/80 mb-1 leading-none uppercase tracking-wide">
                          {conv.role}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate pr-4">
                          {hasMessages ? (
                            lastMsg.sender === 'me' ? `Bạn: ${lastMsg.text}` : lastMsg.text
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
              Chỉ xem nội bộ • Hệ thống mã hóa AES-256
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
                    <span className="text-[9.5px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block mt-1">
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
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-slate-50/50 dark:bg-slate-950/20 scrollbar-thin">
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
                    <div className="max-w-[75%] flex flex-col">
                      <motion.div 
                        whileHover={{ scale: 1.01 }}
                        transition={{ duration: 0.1 }}
                        className={`px-3 py-2 rounded-2xl text-xs leading-relaxed shadow-sm tracking-wide ${
                          isMe 
                            ? 'bg-[#0097A7] text-white rounded-br-none font-medium' 
                            : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/50 dark:border-slate-800/80 rounded-bl-none'
                        }`}
                      >
                        {msg.text}
                      </motion.div>
                      <span className={`text-[9px] font-mono text-slate-400 dark:text-slate-500 mt-1 px-1 flex items-center gap-1 ${isMe ? 'self-end justify-end' : 'self-start'}`}>
                        {msg.timestamp}
                        {isMe && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.1 }}
                          >
                            <CheckCheck size={10} className="text-[#0097A7] dark:text-teal-400 inline" />
                          </motion.span>
                        )}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message input bar */}
            <form 
              onSubmit={handleSendMessage}
              className="p-3 border-t border-slate-150 dark:border-slate-800/80 bg-white dark:bg-slate-950 flex items-center gap-2"
            >
              <button 
                type="button" 
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg cursor-pointer transition-colors"
                title="Đính kèm file"
              >
                <Paperclip size={14} />
              </button>
              
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Nhập tin nhắn..."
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
                disabled={!inputText.trim()}
                whileHover={inputText.trim() ? { scale: 1.05 } : {}}
                whileTap={inputText.trim() ? { scale: 0.95 } : {}}
                className={`p-2.5 rounded-full transition-all flex items-center justify-center ${
                  inputText.trim() 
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
  );
};
