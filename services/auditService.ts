// services/auditService.ts
import { Request, Response, NextFunction } from 'express';
import { db, AuditLog } from './db.ts';

export interface AuditLogParams {
  userId?: string;
  userName?: string;
  action: string;
  resource?: string;
  resourceId?: string;
  oldValues?: any;
  newValues?: any;
  req?: Request;
}

export async function logAction({
  userId,
  userName,
  action,
  resource,
  resourceId,
  oldValues,
  newValues,
  req
}: AuditLogParams): Promise<void> {
  const newLog: AuditLog = {
    id: (db.auditLogs.length + 1).toString(),
    userId,
    userName,
    action,
    resource,
    resourceId,
    oldValues: oldValues ? JSON.stringify(oldValues) : null,
    newValues: newValues ? JSON.stringify(newValues) : null,
    ipAddress: req?.ip || '127.0.0.1',
    userAgent: req?.headers['user-agent'] || 'Unknown',
    createdAt: new Date().toISOString()
  };
  
  db.auditLogs.unshift(newLog);
}

function getActionFromMethod(method: string): string {
  const map: Record<string, string> = {
    GET: 'VIEW',
    POST: 'CREATE',
    PUT: 'UPDATE',
    DELETE: 'DELETE'
  };
  return map[method] || 'UNKNOWN';
}

/**
 * Middleware tự động ghi log hoạt động của các POST, PUT, DELETE requests
 */
export function autoAudit(resource: string, getIdFromReq: (req: Request) => string = (req) => req.params.id) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json;
    let oldData: any = null;

    try {
      // Lưu lại dữ liệu cũ hỗ trợ audit ghi cứu vãn nếu là UPDATE hoặc DELETE
      if ((req.method === 'PUT' || req.method === 'DELETE') && resource) {
        const id = getIdFromReq(req);
        const collection = (db as any)[resource];
        if (Array.isArray(collection)) {
          oldData = collection.find((item: any) => item.id === id);
        }
      }
    } catch (err) {
      console.warn('Failed to pre-fetch old data for audit log', err);
    }

    // Override res.json để tự động ghi log sau khi response thành công
    res.json = function (this: any, data: any) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const actionPrefix = getActionFromMethod(req.method);
        const userObj = (req as any).user;
        
        logAction({
          userId: userObj?.id || 'usr-anonymous',
          userName: userObj?.name || 'Vãng lai',
          action: `${actionPrefix}_${resource.toUpperCase()}`,
          resource,
          resourceId: getIdFromReq(req),
          oldValues: oldData,
          newValues: ['POST', 'PUT'].includes(req.method) ? req.body : null,
          req
        }).catch((err) => console.error('Error logging audit action:', err));
      }
      return originalJson.call(this, data);
    };

    next();
  };
}
