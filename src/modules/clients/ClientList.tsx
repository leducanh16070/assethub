import React, { useState, useMemo, useEffect, useTransition } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Plus, 
  Building2, 
  Filter, 
  Eye, 
  Trash2, 
  Edit,
  Check,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { StickyBar } from '../../components/StickyBar';
import { ExportButton } from '../../components/common/ExportButton';
import { useAuth } from '../../context/AuthContext';
import { ClientForm } from './ClientForm';
import { clientApi, ClientQueryFilters } from './clientApi';

export const ClientList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [clients, setClients] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  
  // CRUD Modal Form states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingClient, setEditingClient] = useState<any | null>(null);

  const [isPending, startTransition] = useTransition();

  // Load clients from full-stack server
  const loadClients = async () => {
    setLoading(true);
    try {
      const filters: ClientQueryFilters = {
        limit: 100, // Fetch a reasonably complete list for client side display search
        skip: 0,
      };
      if (selectedType !== 'all') {
        filters.type = selectedType;
      }
      if (searchTerm) {
        filters.search = searchTerm;
      }
      const response = await clientApi.getClients(filters);
      const clientList = Array.isArray(response) ? response : (response?.data || []);
      const totalCount = Array.isArray(response) ? response.length : (response?.total || clientList.length);
      setClients(clientList);
      setTotal(totalCount);
    } catch (err) {
      console.error('Error fetching clients:', err);
      setToast({ message: 'Không thể tải được danh sách khách hàng từ hệ thống.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, [selectedType]);

  // Handle Search Trigger with simple debounce or transition
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadClients();
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  // Handle Soft-Delete with confirm
  const handleDeleteClient = async (id: string, code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Bạn có chắc chắn muốn xóa khách hàng với mã "${code}" không? Hành vi này sẽ chuyển trạng thái của khách hàng sang "deleted".`)) {
      return;
    }
    
    try {
      await clientApi.deleteClient(id);
      setToast({ message: 'Xóa hồ sơ khách hàng thành công.', type: 'success' });
      loadClients();
    } catch (err: any) {
      console.error('Error deleting client:', err);
      const msg = err.response?.data?.message || 'Không thể xóa khách hàng.';
      setToast({ message: msg, type: 'error' });
    }
  };

  // Maps database system type names to user friendly Vietnamese names
  const translateType = (type: string) => {
    const map: Record<string, string> = {
      individual: 'Cá Nhân (Individual)',
      organization: 'Doanh Nghiệp / Tổ Chức',
      family_office: 'Văn Phòng Gia Đình',
      trust: 'Công Ty Tín Thác',
      fund: 'Quỹ Đầu Tư',
    };
    return map[type] || type;
  };

  // Maps status names to custom high contrast styled badges
  const getStatusBadge = (status: string) => {
    const activeStyle = 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-550/10';
    const pendingStyle = 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border-amber-550/10';
    const inactiveStyle = 'bg-slate-350/10 text-slate-450 dark:text-slate-500 border-slate-350/10';
    const deletedStyle = 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-550/10';

    const clean = (status || 'active').toLowerCase();
    let label = 'Hoạt Động';
    let style = activeStyle;

    if (clean === 'inactive') {
      label = 'Ngừng Hoạt Động';
      style = inactiveStyle;
    } else if (clean === 'pending') {
      label = 'Chờ Duyệt';
      style = pendingStyle;
    } else if (clean === 'deleted') {
      label = 'Đã Xóa';
      style = deletedStyle;
    }

    return (
      <span className={`inline-flex px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider uppercase border ${style}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Toast banner nested */}
      {toast && (
        <div className={`p-4 rounded-xl flex items-start gap-3 border ${
          toast.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
            : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
        }`}>
          {toast.type === 'success' ? <Check size={18} className="shrink-0 mt-0.5" /> : <AlertCircle size={18} className="shrink-0 mt-0.5" />}
          <p className="text-xs font-bold">{toast.message}</p>
        </div>
      )}

      {/* Styled Task Bar Component */}
      <StickyBar
        title="Quản Lý Khách Hàng"
        subtitle="Quản lý thông tin cơ bản, người đại diện pháp luật, cổ đông lớn & cấu trúc biểu quyết."
        badgeLabel={`${total} Khách Hàng`}
        badgeColor="teal"
        actionsSlot={
          <div className="flex items-center gap-3">
            <ExportButton 
              reportType="clients" 
              filters={{ search: searchTerm, segment: selectedType }} 
            />
            <button
              onClick={() => {
                setEditingClient(null);
                setShowFormModal(true);
              }}
              className="flex items-center gap-2 bg-[#0097A7] hover:bg-[#00838F] text-white px-4 py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-colors shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Plus size={15} />
              Khai báo Khách Hàng mới
            </button>
          </div>
        }
        filtersSlot={
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1.5 font-sans">
              <Filter size={12} /> Lĩnh vực phân loại:
            </span>
            <div className="flex p-0.5 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200/50 dark:border-slate-805">
              {[
                { id: 'all', label: 'TẤT CẢ' },
                { id: 'organization', label: 'Doanh nghiệp' },
                { id: 'family_office', label: 'Gia tộc' },
                { id: 'individual', label: 'Cá nhân' }
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => {
                    startTransition(() => {
                      setSelectedType(opt.id);
                    });
                  }}
                  className={`px-3 py-1.5 rounded-md text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                    selectedType === opt.id
                      ? 'bg-white dark:bg-slate-800 text-[#0097A7] dark:text-teal-400 shadow-sm'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-750 dark:hover:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        }
        searchSlot={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
            <input
              type="text"
              placeholder="Tìm kiếm khách hàng theo mã, tên, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 transition-colors text-slate-800 dark:text-slate-200 font-medium"
            />
          </div>
        }
      />

      {/* Pop-up CRUD Modal form for adding/updating clients */}
      {showFormModal && (
        <ClientForm
          initialData={editingClient}
          onSuccess={() => {
            loadClients();
          }}
          onClose={() => {
            setShowFormModal(false);
            setEditingClient(null);
          }}
        />
      )}

      {/* Main Client Table Grid */}
      <div className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Hồ sơ khách hàng đối tác đầu tư
          </h3>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">
            Kết quả: {clients.length} thực thể hồ sơ
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#0097A7] mx-auto" />
            <p className="text-xs text-slate-450 font-mono tracking-widest uppercase">Đang đồng bộ dữ liệu với hệ thống PostgreSQL...</p>
          </div>
        ) : clients.length === 0 ? (
          <div className="p-20 text-center text-slate-400 dark:text-slate-500 space-y-3">
            <Building2 className="mx-auto text-slate-300 dark:text-slate-800" size={40} />
            <p className="text-sm font-medium">Chưa ghi nhận đối tượng hợp tác nào. Hãy thêm khách hàng đầu tiên!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/30 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-left border-b border-slate-100 dark:border-slate-900">
                  <th className="py-4 px-6">Mã Khách Hàng</th>
                  <th className="py-4 px-6">Tên Khách Hàng / Pháp Nhân</th>
                  <th className="py-4 px-6">Loại Hình</th>
                  <th className="py-4 px-6">Email Trao Đổi Suốt</th>
                  <th className="py-4 px-6">Số Điện Thoại</th>
                  <th className="py-4 px-6 text-center">Trạng Thái</th>
                  <th className="py-4 px-6 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => {
                  return (
                    <tr 
                      key={client.id}
                      className="group border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors duration-150 text-slate-700 dark:text-slate-300"
                    >
                      {/* Code identifier */}
                      <td className="py-2 px-6 font-mono text-xs font-bold uppercase text-[#0097A7] dark:text-teal-400">
                        {client.clientCode}
                      </td>

                      {/* Display name */}
                      <td className="py-4 px-6">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white hover:text-[#0097A7] dark:hover:text-teal-400 block transition-colors leading-tight">
                          {client.fullName}
                        </span>
                        {client.taxCode && (
                          <span className="block text-[9px] font-mono font-bold text-[#0097A7] dark:text-teal-400 mt-0.5">
                            MST: {client.taxCode}
                          </span>
                        )}
                      </td>

                      {/* Broad type */}
                      <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                        {translateType(client.type)}
                      </td>

                      {/* Primary email */}
                      <td className="py-4 px-6 text-xs font-mono">
                        {client.email || '—'}
                      </td>

                      {/* Direct phone */}
                      <td className="py-4 px-6 text-xs font-mono">
                        {client.phone || '—'}
                      </td>

                      {/* Core database status */}
                      <td className="py-4 px-6 text-center">
                        {getStatusBadge(client.status)}
                      </td>

                      {/* Functional control panel */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-80 group-hover:opacity-100 transition-all duration-150">
                          {/* View detail profiling dashboard */}
                          <button
                            onClick={() => navigate(`/clients/detail/${client.id}`)}
                            title="Xem chi tiết"
                            className="bg-slate-100 hover:bg-teal-500/10 text-slate-600 dark:bg-slate-900 dark:hover:bg-teal-500/10 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 p-2 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye size={13} />
                          </button>
                          
                          {/* Modify standard attributes */}
                          <button
                            onClick={() => {
                              setEditingClient(client);
                              setShowFormModal(true);
                            }}
                            title="Cập nhật thông tin"
                            className="bg-slate-100 hover:bg-amber-500/10 text-slate-600 dark:bg-slate-900 dark:hover:bg-amber-500/10 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 p-2 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit size={13} />
                          </button>

                          {/* Soft Delete */}
                          <button
                            onClick={(e) => handleDeleteClient(client.id, client.clientCode, e)}
                            title="Xóa mềm khách hàng"
                            className="bg-slate-100 hover:bg-rose-500/10 text-slate-600 dark:bg-slate-900 dark:hover:bg-rose-500/10 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-2 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
