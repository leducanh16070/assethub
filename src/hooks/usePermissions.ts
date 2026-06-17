import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

export function usePermissions() {
  const { user } = useAuth();
  
  return useMemo(() => {
    const role = user?.role || 'viewer';
    const roles = role ? [role] : [];
    
    return {
      role,
      isAdmin: role === 'admin',
      isHR: role === 'hr',
      isProjectManager: role === 'project_manager',
      isAnalyst: role === 'analyst',
      isCompliance: role === 'compliance',
      isViewer: role === 'viewer' || roles.length === 0,
      roles,
      user
    };
  }, [user]);
}
