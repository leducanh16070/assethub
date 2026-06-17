import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Logo } from './Logo';
import { 
  LayoutDashboard, 
  Package, 
  Briefcase, 
  Users, 
  FileText, 
  Shield, 
  FolderLock, 
  Handshake, 
  Wallet, 
  UserPlus, 
  Settings, 
  Eye, 
  History, 
  FileCheck,
  ChevronRight,
  ChevronDown,
  LogOut,
  Building2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { MENU_CONFIG, PATH_LABELS, NAV_METADATA, MenuItemConfig, CompanyChildItem } from '../config/menu.config';

// Safe map of icon components for top-level and subcategories
const iconMap: Record<string, React.ComponentType<any>> = {
  LayoutDashboard,
  Package,
  Briefcase,
  Users,
  FileText,
  Shield,
  FolderLock,
  Handshake,
  Wallet,
  UserPlus,
  Settings,
  Eye,
  History,
  FileCheck,
  Building2
};

interface SidebarProps {
  currentActive?: string;
  onNavigate?: (menuId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentActive = 'dashboard-aum', 
  onNavigate 
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { isAdmin, isHR, isProjectManager, isAnalyst, isCompliance } = usePermissions();

  const [activeClientId, setActiveClientId] = useState(() => {
    return localStorage.getItem('activeClientId') || 'vinh-thinh';
  });

  useEffect(() => {
    const handleStorageChange = () => {
      setActiveClientId(localStorage.getItem('activeClientId') || 'vinh-thinh');
    };
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(() => {
      const stored = localStorage.getItem('activeClientId') || 'vinh-thinh';
      if (stored !== activeClientId) {
        setActiveClientId(stored);
      }
    }, 1000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [activeClientId]);

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    '/dashboard': true
  });
  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({});

  // Memoize menu configuration based on logged-in user role
  const menuConfig = useMemo(() => {
    if (isAdmin) return MENU_CONFIG.admin;
    if (isHR) return MENU_CONFIG.hr;
    if (isProjectManager) return MENU_CONFIG.project_manager;
    if (isAnalyst) return MENU_CONFIG.analyst;
    if (isCompliance) return MENU_CONFIG.compliance;
    return MENU_CONFIG.viewer;
  }, [isAdmin, isHR, isProjectManager, isAnalyst, isCompliance]);

  // Sub-categories list for Internal menu
  const companySubCategories = useMemo(() => [
    { id: 'staff', name: 'Nhân sự', icon: 'Users' },
    { id: 'partners', name: 'Công ty / Đối tác', icon: 'Handshake' },
    { id: 'reports', name: 'Báo cáo', icon: 'FileText' },
    { id: 'vault', name: 'Vault / Két', icon: 'FolderLock' },
    { id: 'transactions', name: 'Giao dịch', icon: 'Wallet' },
    { id: 'hr', name: 'HR (Ứng viên)', icon: 'UserPlus' },
    { id: 'admin', name: 'Hệ thống Admin', icon: 'Settings', adminOnly: true }
  ], []);

  // Helper to translate route keys to correct Vietnamese text
  const getLabel = (pathOrKey: string): string => {
    return PATH_LABELS[pathOrKey] || pathOrKey.split('/').pop()?.replace(/-/g, ' ').toUpperCase() || pathOrKey;
  };

  // Check if a child path is active
  const isChildActive = (childPath: string, currentActiveState: string, pathname: string): boolean => {
    const metadata = NAV_METADATA[childPath];
    if (metadata) {
      if (metadata.isStateBased) {
        return currentActiveState === metadata.id;
      } else if (metadata.navigatePath) {
        const normalizedNavPath = metadata.navigatePath.replace(':clientId', '[^/]+');
        const regex = new RegExp(`^${normalizedNavPath}($|/)`);
        return regex.test(pathname);
      }
    }
    const normalizedChild = childPath.replace(':clientId', '[^/]+');
    const regex = new RegExp(`^${normalizedChild}($|/)`);
    return regex.test(pathname);
  };

  // Check if a parent item is active
  const isParentActive = (key: string, item: MenuItemConfig, currentActiveState: string, pathname: string): boolean => {
    if (!item.children || item.children.length === 0) {
      const parentMetadata = NAV_METADATA[item.path];
      if (parentMetadata && parentMetadata.isStateBased) {
        return currentActiveState === parentMetadata.id;
      }
      return pathname === item.path || pathname.startsWith(item.path);
    }
    
    return item.children.some(child => {
      if (typeof child === 'string') {
        return isChildActive(child, currentActiveState, pathname);
      } else {
        return isChildActive(child.path, currentActiveState, pathname);
      }
    });
  };

  // Automatically open active parent menus and sub-menus on load or change
  useEffect(() => {
    const newOpenMenus = { ...openMenus };
    const newOpenSubMenus = { ...openSubMenus };
    let changed = false;

    Object.keys(menuConfig).forEach(key => {
      const item = menuConfig[key];
      if (!item) return;

      const hasActiveStringChild = item.children && item.children.some(childPath => 
        typeof childPath === 'string' && isChildActive(childPath, currentActive, location.pathname)
      );

      const hasActiveObjectChild = item.children && item.children.some(child => 
        typeof child === 'object' && isChildActive(child.path, currentActive, location.pathname)
      );

      if (hasActiveStringChild || hasActiveObjectChild) {
        if (!newOpenMenus[item.path]) {
          newOpenMenus[item.path] = true;
          changed = true;
        }
      }

      if (key === 'internal' && item.children) {
        item.children.forEach(child => {
          if (typeof child === 'object') {
            if (isChildActive(child.path, currentActive, location.pathname)) {
              if (!newOpenSubMenus[child.parent]) {
                newOpenSubMenus[child.parent] = true;
                changed = true;
              }
            }
          }
        });
      }
    });

    if (changed) {
      setOpenMenus(newOpenMenus);
      setOpenSubMenus(newOpenSubMenus);
    }
  }, [location.pathname, menuConfig, currentActive]);

  const toggleMenu = (path: string) => {
    setOpenMenus(prev => ({ ...prev, [path]: !prev[path] }));
  };

  const toggleSubMenu = (subId: string) => {
    setOpenSubMenus(prev => ({ ...prev, [subId]: !prev[prev.id === subId ? '' : subId] }));
  };

  const handleParentClick = (key: string, item: MenuItemConfig) => {
    const hasChildren = item.children && item.children.length > 0;
    if (hasChildren) {
      toggleMenu(item.path);
    } else {
      const parentMetadata = NAV_METADATA[item.path];
      if (parentMetadata && parentMetadata.isStateBased) {
        navigate('/');
        if (onNavigate) {
          onNavigate(parentMetadata.id);
        }
      } else {
        navigate(item.path);
      }
    }
  };

  const handleChildClick = (childPath: string) => {
    const metadata = NAV_METADATA[childPath];
    const resolvedPath = childPath.replace(':clientId', activeClientId);
    if (metadata) {
      if (metadata.isStateBased) {
        navigate('/');
        if (onNavigate) {
          onNavigate(metadata.id);
        }
      } else {
        const actualPath = (metadata.navigatePath || childPath).replace(':clientId', activeClientId);
        navigate(actualPath);
        if (onNavigate) {
          onNavigate(metadata.id);
        }
      }
    } else {
      navigate(resolvedPath);
    }
  };

  return (
    <aside className="w-72 bg-slate-50 dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col h-screen fixed top-0 left-0 z-20 text-slate-700 dark:text-slate-300 transition-colors duration-250">
      {/* Brand Logo Header */}
      <div className="pt-8 pb-4 px-8 shrink-0">
        <Logo size="md" className="text-slate-900 dark:text-white" />
      </div>

      {/* Styled Scrollable Menu list */}
      <nav className="flex-1 overflow-y-auto px-6 py-4 space-y-1 sidebar-scroll">
        {(Object.entries(menuConfig) as [string, MenuItemConfig][]).map(([key, item], index) => {
          if (!item) return null;
          const Icon = iconMap[item.icon] || Package;
          const hasChildren = item.children && item.children.length > 0;
          const isActive = isParentActive(key, item, currentActive, location.pathname);
          const isOpen = !!openMenus[item.path];

          return (
            <div key={`${key}-${index}`} className="mb-2">
              <button
                onClick={() => handleParentClick(key, item)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                  isActive 
                    ? 'bg-slate-200/60 dark:bg-slate-900/60 text-[#0097A7] dark:text-teal-400 font-extrabold border border-slate-300/25 dark:border-slate-800/40' 
                    : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon 
                    size={17} 
                    className={`transition-colors duration-300 ${
                      isActive ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7]'
                    }`} 
                  />
                  <span>{item.name}</span>
                </div>
                {hasChildren ? (
                  <ChevronRight 
                    size={14} 
                    className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-300 ${
                      isOpen ? 'rotate-90' : ''
                    }`} 
                  />
                ) : (
                  isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#0097A7] animate-pulse" />
                )}
              </button>

              {/* Collapsible Submenus */}
              {hasChildren && isOpen && (
                <div className="pl-4 mt-1 space-y-1 overflow-hidden transition-all duration-300">
                  <div className="border-l border-slate-200 dark:border-slate-800 pl-3 py-1 space-y-1">
                    
                    {/* Check if children type is string (Flat hierarchy like Dashboard and Clients) */}
                    {(() => {
                      const firstRiskIndex = item.children ? item.children.findIndex(c => typeof c === 'string' && c.includes('/risk')) : -1;
                      
                      return item.children!.map((child, idx) => {
                        if (typeof child === 'string') {
                          const isSubActive = isChildActive(child, currentActive, location.pathname);
                          return (
                            <React.Fragment key={`${child}-${idx}`}>
                              {idx === firstRiskIndex && (
                                <div className="pt-3 pb-1.5 px-3 border-t border-slate-200/80 dark:border-slate-800/85 my-2">
                                  <span className="text-[9px] font-black tracking-widest text-[#0097A7] dark:text-teal-400 uppercase font-mono">
                                    Rủi ro & Treasury
                                  </span>
                                </div>
                              )}
                              <button
                                onClick={() => handleChildClick(child)}
                                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                                  isSubActive
                                    ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80 font-black'
                                    : 'text-slate-400/85 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    isSubActive ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                                  }`} />
                                  {getLabel(child)}
                                </span>
                              </button>
                            </React.Fragment>
                          );
                        }
                        return null;
                      });
                    })()}

                    {/* Double-Nested Category Submenus (For 'Internal' group) */}
                    {key === 'internal' && (() => {
                      // Filter categorizations that actually have items in user menu
                      const activeSubs = companySubCategories.filter(category => {
                        if (category.adminOnly && !isAdmin) return false;
                        return item.children!.some(c => typeof c === 'object' && c.parent === category.id);
                      });

                      return activeSubs.map((sub, idx) => {
                        const subChildren = (item.children as CompanyChildItem[]).filter(c => c.parent === sub.id);
                        const hasSingleChild = subChildren.length === 1;
                        const isSubOpen = !!openSubMenus[sub.id];
                        const isCategoryActive = subChildren.some(c => isChildActive(c.path, currentActive, location.pathname));
                        const SubIcon = iconMap[sub.icon] || Building2;

                        return (
                          <div key={`${sub.id}-${idx}`} className="mb-1">
                            <button
                              onClick={() => {
                                if (hasSingleChild) {
                                  handleChildClick(subChildren[0].path);
                                } else {
                                  toggleSubMenu(sub.id);
                                }
                              }}
                              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[11px] font-black tracking-wider uppercase transition-all duration-200 cursor-pointer ${
                                isCategoryActive
                                  ? 'text-[#0097A7] dark:text-teal-400 font-bold bg-slate-200/20 dark:bg-slate-900/40'
                                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <SubIcon size={12} className="text-slate-400 dark:text-slate-500" />
                                <span>{sub.name}</span>
                              </span>
                              {!hasSingleChild ? (
                                <ChevronDown 
                                  size={11} 
                                  className={`text-slate-400 transition-transform duration-200 ${
                                    isSubOpen ? 'rotate-180' : ''
                                  }`} 
                                />
                              ) : (
                                isCategoryActive && <span className="w-1.5 h-1.5 rounded-full bg-[#0097A7]" />
                              )}
                            </button>

                            {/* Nested leaf items */}
                            {!hasSingleChild && isSubOpen && (
                              <div className="pl-3 mt-1 space-y-1 border-l border-slate-200/50 dark:border-slate-800/50 ml-1.5 py-0.5">
                                {subChildren.map((leaf, leafIdx) => {
                                  const isLeafActive = isChildActive(leaf.path, currentActive, location.pathname);

                                  return (
                                    <button
                                      key={`${leaf.path}-${leafIdx}`}
                                      onClick={() => handleChildClick(leaf.path)}
                                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-[10px] font-bold tracking-wide uppercase transition-all duration-250 cursor-pointer ${
                                        isLeafActive
                                          ? 'text-slate-900 dark:text-white bg-slate-200/30 dark:bg-slate-900/60 font-black'
                                          : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-850 dark:hover:text-slate-350'
                                      }`}
                                    >
                                      <span className="flex items-center gap-1.5">
                                        <span className={`w-1 h-1 rounded-full ${
                                          isLeafActive ? 'bg-[#0097A7]' : 'bg-transparent'
                                        }`} />
                                        <span>{leaf.name}</span>
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      });
                    })()}

                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Modern User Profile & Logs out footer */}
      <div className="p-5 border-t border-slate-200 dark:border-slate-900 bg-slate-100/30 dark:bg-slate-900/30 shrink-0">
        <div className="flex items-center justify-between p-2 rounded-xl transition-colors duration-250">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-[#0097A7] text-white overflow-hidden flex items-center justify-center font-black font-sans text-xs shadow-sm">
                {user ? user.name.split(' ').slice(-1)[0].substring(0, 2).toUpperCase() : 'AH'}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full" />
            </div>

            <div className="flex flex-col text-left">
              <span className="text-xs font-black text-slate-800 dark:text-white max-w-[110px] truncate" title={user?.name || 'Vãng lai'}>
                {user?.name || 'Vãng lai'}
              </span>
              <span className="text-[9px] font-black tracking-wider text-[#0097A7] dark:text-teal-400 uppercase mt-0.5 font-mono truncate max-w-[110px]" title={user?.role || 'VIEWER'}>
                {user ? user.role.replace('_', ' ') : 'VIEWER'}
              </span>
            </div>
          </div>

          <button 
            onClick={() => logout()}
            className="text-red-500 hover:text-red-650 transition-colors p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer"
            title="Đăng xuất hệ thống"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
