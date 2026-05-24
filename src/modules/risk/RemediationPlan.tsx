import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Clock, 
  AlertOctagon, 
  User, 
  Send, 
  Plus, 
  History, 
  TrendingDown, 
  DollarSign, 
  MessageSquare,
  FileSpreadsheet
} from 'lucide-react';
import { StickyBar } from '../../components/StickyBar';

interface RemediationAction {
  id: string;
  category: string;
  riskName: string;
  exposure: string;
  actionName: string;
  assignee: string;
  deadline: string;
  status: 'HOÀN THÀNH' | 'ĐANG XỬ LÝ' | 'CHẬM TRỄ';
}

interface ChatMessage {
  sender: string;
  role: string;
  time: string;
  content: string;
  initials: string;
}

export const RemediationPlan: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Selected Entity Name
  const entityName = id === 'EL-88902' ? 'Lâm Phan Quốc Anh' : 'Grand Horizon Capital';

  // Priority Actions State for dynamic insertion
  const [actions, setActions] = useState<RemediationAction[]>([
    {
      id: 'act-1',
      category: 'RỦI RO NGOẠI HỐI',
      riskName: 'Biến động tỷ giá USD/VND',
      exposure: 'Phơi nhiễm dự kiến: $2.4M',
      actionName: 'Thiết lập Forward Contract',
      assignee: 'Lê Minh Anh',
      deadline: '15/11/2024',
      status: 'HOÀN THÀNH'
    },
    {
      id: 'act-2',
      category: 'RỦI RO NGOẠI HỐI',
      riskName: 'Biến động tỷ giá USD/VND',
      exposure: 'Phơi nhiễm dự kiến: $2.4M',
      actionName: 'Tái cấu trúc nợ vay ngoại tệ',
      assignee: 'Trần Quốc Nam',
      deadline: '30/11/2024',
      status: 'ĐANG XỬ LÝ'
    },
    {
      id: 'act-3',
      category: 'RỦI RO TÀI CHÍNH',
      riskName: 'Thiếu hụt thanh khoản ngắn hạn',
      exposure: 'Khoảng cách dòng tiền: -15.5B VND',
      actionName: 'Mở rộng hạn mức tín dụng dự phòng',
      assignee: 'Phạm Gia Bảo',
      deadline: '01/11/2024',
      status: 'CHẬM TRỄ'
    },
    {
      id: 'act-4',
      category: 'RỦI RO TÀI CHÍNH',
      riskName: 'Thiếu hụt thanh khoản ngắn hạn',
      exposure: 'Khoảng cách dòng tiền: -15.5B VND',
      actionName: 'Thanh lý tài sản phi cốt lõi',
      assignee: 'Nguyễn Thủy Chi',
      deadline: '20/12/2024',
      status: 'ĐANG XỬ LÝ'
    }
  ]);

  // Chat message logs state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'Lê Minh Anh',
      role: 'Risk Officer',
      time: '10:45 AM, Hôm nay',
      content: 'Hợp đồng Forward với Vietcombank đã hoàn tất ký kết. Tỷ giá chốt tại 25,450. Đang chờ xác nhận từ phía kho bạc.',
      initials: 'MA'
    },
    {
      sender: 'Phạm Gia Bảo',
      role: 'Investment Manager',
      time: '09:12 AM, Hôm nay',
      content: 'Cần đẩy nhanh tiến độ hạn mức tín dụng. Bên ngân hàng yêu cầu thêm báo cáo tài chính kiểm toán 6 tháng đầu năm.',
      initials: 'GB'
    }
  ]);

  const [inputMsg, setInputMsg] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [newCategory, setNewCategory] = useState('RỦI RO TÀI CHÍNH');
  const [newRiskName, setNewRiskName] = useState('');
  const [newActionName, setNewActionName] = useState('');
  const [newAssignee, setNewAssignee] = useState('');
  const [newDeadline, setNewDeadline] = useState('');

  // Handle appending chat messages statefully
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    setMessages(prev => [
      ...prev,
      {
        sender: 'Huy Nguyễn',
        role: 'Senior Partner (Bạn)',
        time: 'Vừa xong',
        content: inputMsg,
        initials: 'HN'
      }
    ]);
    setInputMsg('');
  };

  // Add Action handler
  const handleAddActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiskName.trim() || !newActionName.trim() || !newAssignee.trim()) {
      alert('Vui lòng hoàn thành mọi trường dữ liệu hành động!');
      return;
    }

    const newItem: RemediationAction = {
      id: `act-${Date.now()}`,
      category: newCategory,
      riskName: newRiskName,
      exposure: 'Phơi nhiễm tính toán sơ bộ: $500K',
      actionName: newActionName,
      assignee: newAssignee,
      deadline: newDeadline || '31/12/2024',
      status: 'ĐANG XỬ LÝ'
    };

    setActions(prev => [...prev, newItem]);
    setShowAddForm(false);
    
    // Clear inputs
    setNewRiskName('');
    setNewActionName('');
    setNewAssignee('');
    setNewDeadline('');
  };

  return (
    <div id="remediation-plan-root" className="space-y-6">

      {/* Corporate tasks StickyBar header alignment */}
      <StickyBar 
        title={
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-widest text-[#0097A7] uppercase">Khắc phục chiến lược</span>
            <span className="text-slate-350 dark:text-slate-650 font-mono">/</span>
            <span className="text-xs uppercase font-extrabold text-slate-550 dark:text-slate-400 tracking-tight">Cấu trúc giảm thiểu Q4</span>
          </div>
        }
        actionsSlot={
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/risk/post-remediation-report')}
              className="flex items-center gap-2 bg-[#0097A7]/10 hover:bg-[#0097A7]/20 border border-[#0097A7]/20 text-[#0097A7] px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all duration-300 cursor-pointer"
            >
              <FileSpreadsheet size={14} />
              Xem báo cáo hiệu quả
            </button>
            <button 
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-1.5 bg-[#0097A7] hover:bg-[#0097A7]/95 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all duration-300 cursor-pointer shadow shadow-[#0097A7]/20"
            >
              <Plus size={15} />
              Thêm hành động mới
            </button>
          </div>
        }
      />

      {/* Main mitigation banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0097A7]">Risk Mitigation Strategy</span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {entityName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
            Kế hoạch khắc phục và giảm thiểu rủi ro chiến lược cho giai đoạn Q4/2024. Tập trung khôi phục thanh khoản ròng ổn định chỉ số ngoại tệ.
          </p>
        </div>

        {/* Current Risk Indicator Tag Block */}
        <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-205 dark:border-slate-850 p-4 rounded-2xl flex items-center gap-4 shrink-0">
          <div>
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 block uppercase tracking-wider">
              Chỉ số rủi ro hiện tại
            </span>
            <span className="text-3xl font-black text-red-500 block text-right">
              7.4
            </span>
            <span className="text-[9px] font-extrabold text-red-500 bg-red-500/10 px-1.5 py-0.5 mt-1 rounded uppercase tracking-wider inline-block">
              Mức độ cao
            </span>
          </div>
        </div>
      </div>

      {/* Actions and Status Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Overall Completion Progress Visual Indicators (Spans 8/12) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Tiến độ khắc phục tổng thể</h3>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">ACTIONS: 12/18</span>
            </div>
            <p className="text-xs font-black text-[#0097A7]">68% mục tiêu đã hoàn thành</p>

            {/* Simulated bar chart heights representing categorical steps completed */}
            <div className="flex items-end justify-between gap-3 h-32 mt-6 max-w-md mx-auto">
              {[
                { label: 'Th.12', val: 'h-[30%] bg-slate-300 dark:bg-slate-800' },
                { label: 'Th.11', val: 'h-[60%] bg-slate-300 dark:bg-slate-800' },
                { label: 'Th.10', val: 'h-[85%] bg-slate-350 dark:bg-slate-700' },
                { label: 'Th.9', val: 'h-[50%] bg-[#0097A7] dark:bg-slate-400' },
                { label: 'Th.8', val: 'h-[95%] bg-slate-950 dark:bg-white' },
                { label: 'Th.7', val: 'h-[40%] bg-[#0097A7] dark:bg-slate-800' }
              ].map((b, idx) => (
                <div key={idx} className="flex flex-col items-center gap-2 flex-grow">
                  <div className={`w-full rounded-md ${b.val} transition-all duration-500`} />
                  <span className="text-[9px] font-bold text-slate-400 font-mono tracking-wider">{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Categories Risk Status indicators table (Spans 4/12) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-5">
            Trạng thái rủi ro
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-red-200 bg-red-500/[0.03] dark:border-red-950 dark:bg-red-950/20">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Thanh khoản</span>
              <span className="text-[10px] font-black text-red-500 bg-red-500/10 px-2 py-0.5 rounded">NGHIÊM TRỌNG</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-amber-250 bg-amber-500/[0.02] dark:border-amber-950 dark:bg-amber-950/20">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Thị trường</span>
              <span className="text-[10px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">TRUNG BÌNH</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-emerald-200 bg-emerald-55/40 dark:border-emerald-950 dark:bg-emerald-950/20">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Vận hành</span>
              <span className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-lg">THẤP</span>
            </div>
          </div>
        </div>

      </div>

      {/* Dynamic Actions Adding Dialog Overlay (Pure stateful modal) */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-scaleUp">
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase mb-4">
              Thêm hành động khắc phục mới
            </h3>
            
            <form onSubmit={handleAddActionSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-extrabold text-slate-400 block uppercase mb-1">Mục rủi ro phân phối</label>
                <select 
                  value={newCategory} 
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2 text-xs border border-slate-200 dark:border-slate-800"
                >
                  <option value="RỦI RO NGOẠI HỐI">RỦI RO NGOẠI HỐI</option>
                  <option value="RỦI RO TÀI CHÍNH">RỦI RO TÀI CHÍNH</option>
                  <option value="RỦI RO PHÁP LÝ">RỦI RO PHÁP LÝ</option>
                  <option value="RỦI RO VẬN HÀNH">RỦI RO VẬN HÀNH</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-extrabold text-slate-400 block uppercase mb-1">Tên sự kiện rủi ro</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Biến động tỷ giá" 
                    value={newRiskName}
                    onChange={(e) => setNewRiskName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-xs border border-slate-200 dark:border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-extrabold text-slate-400 block uppercase mb-1">Hành động khắc phục</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Thiết lập Forward Contract" 
                    value={newActionName}
                    onChange={(e) => setNewActionName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-xs border border-slate-200 dark:border-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-extrabold text-slate-400 block uppercase mb-1">Chuyên viên phụ trách</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Lê Minh Anh" 
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-xs border border-slate-200 dark:border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-extrabold text-slate-400 block uppercase mb-1">Thời hạn thực thi</label>
                  <input 
                    type="text" 
                    placeholder="31/12/2024" 
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-xs border border-slate-200 dark:border-slate-800"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-850">
                <button 
                  type="button" 
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-500 rounded-xl uppercase font-bold cursor-pointer"
                >
                  HỦY BỎ
                </button>
                <button 
                  type="submit"
                  className="bg-[#0097A7] text-white font-extrabold text-xs px-5 py-2.5 rounded-xl uppercase transition-colors cursor-pointer"
                >
                  XÁC NHẬN THÊM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Biến cố rủi ro ưu tiên (AUM Priority actions table) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-5">
          Biến cố rủi ro ưu tiên
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans border-collapse">
            <thead>
              <tr className="border-b border-slate-150 dark:border-slate-800/80 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                <th className="py-4 px-3 w-1/4">Sự kiện Rủi ro</th>
                <th className="py-4 px-3">Hành động giảm rủi ro</th>
                <th className="py-4 px-3">Phụ trách</th>
                <th className="py-4 px-3">Thời hạn</th>
                <th className="py-4 px-3 text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs">
              {actions.map((act) => (
                <tr key={act.id} className="hover:bg-slate-50/[0.4] dark:hover:bg-slate-950/20 transition-colors">
                  <td className="py-4 px-3">
                    <span className="text-[10px] font-extrabold text-red-500 bg-red-500/5 dark:bg-red-500/10 border border-red-500/10 px-1.5 py-0.5 rounded uppercase tracking-wider inline-block mb-1.5 font-mono">
                      {act.category}
                    </span>
                    <span className="text-xs font-black text-slate-800 dark:text-white block">
                      {act.riskName}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                      {act.exposure}
                    </span>
                  </td>
                  <td className="py-4 px-3 text-slate-700 dark:text-slate-350 font-bold">
                    {act.actionName}
                  </td>
                  <td className="py-4 px-3 font-semibold text-slate-600 dark:text-slate-400">
                    {act.assignee}
                  </td>
                  <td className="py-4 px-3 font-mono text-slate-500 dark:text-slate-540 font-bold">
                    {act.deadline}
                  </td>
                  <td className="py-4 px-3 text-right">
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded inline-block tracking-wide ${
                      act.status === 'HOÀN THÀNH'
                        ? 'text-emerald-500 bg-emerald-500/10'
                        : act.status === 'ĐANG XỬ LÝ'
                        ? 'text-blue-500 bg-blue-500/10'
                        : 'text-red-500 bg-red-500/10'
                    }`}>
                      {act.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Grid: Discussions block + Audit changelog trail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chat Component: Thảo luận nội bộ */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-5">
              <MessageSquare className="text-[#0097A7]" size={18} />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                Thảo luận nội bộ
              </h3>
            </div>

            {/* Chat list block with overflow */}
            <div className="space-y-4 max-h-72 overflow-y-auto pr-2">
              {messages.map((msg, index) => (
                <div key={index} className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 font-mono text-[11px] font-black flex items-center justify-center text-[#0097A7] shrink-0">
                    {msg.initials}
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-3 rounded-2xl flex-grow">
                    <div className="flex items-center gap-2 mb-1 justify-between flex-wrap">
                      <span className="text-xs font-black text-slate-800 dark:text-white leading-none">
                        {msg.sender} <em className="text-[10px] text-slate-400 dark:text-slate-500 not-italic font-normal">({msg.role})</em>
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 tracking-wider">
                        {msg.time}
                      </span>
                    </div>
                    <p className="text-xs text-slate-650 dark:text-slate-400 mt-1 leading-relaxed">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form chat inputs */}
          <form onSubmit={handleSendMessage} className="mt-6 border-t border-slate-100 dark:border-slate-850 pt-4 flex gap-3">
            <input 
              type="text" 
              placeholder="Nhập ý kiến thảo luận chiến lược của bạn..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              className="flex-grow bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-[#0097A7] text-slate-800 dark:text-white"
            />
            <button 
              type="submit"
              className="p-2.5 bg-[#0097A7] hover:bg-[#0097A7]/95 text-white rounded-xl cursor-pointer shadow shadow-[#0097A7]/20 shrink-0"
            >
              <Send size={15} />
            </button>
          </form>
        </div>

        {/* Change audit log: Nhật ký thay đổi */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <History className="text-[#0097A7]" size={18} />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
              Nhật ký thay đổi
            </h3>
          </div>

          <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3 space-y-6">
            <div className="relative">
              <span className="absolute -left-9 top-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-slate-900 shadow" />
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-extrabold text-slate-400">Hôm nay, 14:00</span>
                <p className="text-xs text-slate-700 dark:text-slate-350 leading-relaxed font-bold">
                  Hệ thống tự động cập nhật mức độ rủi ro thanh khoản lên <span className="text-red-500 font-black">Nghiêm trọng</span>.
                </p>
              </div>
            </div>

            <div className="relative">
              <span className="absolute -left-9 top-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-extrabold text-slate-400">Hôm qua, 16:30</span>
                <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed">
                  <strong className="text-slate-850 dark:text-slate-300 font-extrabold">Lê Minh Anh</strong> đã thay đổi trạng thái hành động &ldquo;Forward Contract&rdquo; sang <span className="text-emerald-500 font-bold">Hoàn thành</span>.
                </p>
              </div>
            </div>

            <div className="relative">
              <span className="absolute -left-9 top-1 w-3 h-3 bg-slate-350 dark:bg-slate-700 rounded-full border-2 border-white dark:border-slate-900" />
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-extrabold text-slate-400">22 Th10, 2024</span>
                <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed">
                  <strong className="text-slate-850 dark:text-slate-300 font-extrabold">Hồ sơ quản trị viên</strong> đã khởi tạo bản kế hoạch khắc phục rủi ro Q4 thành công.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
