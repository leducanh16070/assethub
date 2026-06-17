import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './audit-log.entity';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepository: Repository<AuditLog>,
  ) {}

  /**
   * Log an audit event securely
   */
  async log(logData: Partial<AuditLog>): Promise<AuditLog> {
    try {
      const entry = this.auditRepository.create(logData);
      return await this.auditRepository.save(entry);
    } catch (err) {
      this.logger.error(`Failed to record audit log record: ${err.message}`, err.stack);
      // Fail-silent or failsafe to not break business executions
      return null;
    }
  }

  /**
   * Retrieve all audit logs with sorting and query scopes
   */
  async findAll(limit = 100, skip = 0, action?: string, userId?: string): Promise<[AuditLog[], number]> {
    const qb = this.auditRepository.createQueryBuilder('log');
    
    if (action) {
      qb.andWhere('log.action = :action', { action });
    }
    
    if (userId) {
      qb.andWhere('log.userId = :userId', { userId });
    }

    qb.orderBy('log.createdAt', 'DESC')
      .take(limit)
      .skip(skip);

    return await qb.getManyAndCount();
  }

  /**
   * Generate highly structured CSV contents for immediate compliance audits export
   */
  async exportCsv(): Promise<string> {
    const logs = await this.auditRepository.find({
      order: { createdAt: 'DESC' },
      take: 5000 // Safely bound maximum exports to maintain high database speed
    });

    const headers = 'ID,Timestamp,User ID,Username,Action,Method,Endpoint,IP Address,Status,Latency (ms)\n';
    const rows = logs.map(l => {
      const time = l.createdAt?.toISOString() || '';
      const esc = (val: any) => `"${String(val || '').replace(/"/g, '""')}"`;
      return `${l.id},${time},${esc(l.userId)},${esc(l.userName)},${esc(l.action)},${esc(l.method)},${esc(l.endpoint)},${esc(l.ipAddress)},${l.responseStatus},${l.latencyMs}`;
    }).join('\n');

    return headers + rows;
  }
}
