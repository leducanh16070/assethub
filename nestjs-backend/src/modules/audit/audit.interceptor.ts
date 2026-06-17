import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from './audit.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest();
    const response = httpContext.getResponse();
    
    // Track execution latency
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: (responseBody) => {
          this.recordLog(request, response, startTime, responseBody);
        },
        error: (err) => {
          this.recordLog(request, response, startTime, null, err);
        }
      })
    );
  }

  private recordLog(request: any, response: any, startTime: number, responseBody: any, error?: any) {
    const latency = Date.now() - startTime;
    const statusCode = error ? (error.status || 500) : response.statusCode;

    // Get current authenticated user details if attached by JwtAuthGuard
    const user = request.user || null;
    const userId = user ? user.id : (request.body?.userId || request.headers['x-requester-id'] || 'anonymous');
    const userName = user ? user.name : (request.body?.email || 'Guest');

    // Filter and mask any password or token details to avoid storing secrets in plain text
    const sanitizedBody = this.sanitizeBody(request.body);

    const logEntry = {
      userId: String(userId),
      userName,
      action: `${request.method} ${request.route?.path || request.path}`,
      method: request.method,
      endpoint: request.originalUrl || request.url,
      requestBody: sanitizedBody,
      ipAddress: request.ip || request.headers['x-forwarded-for'] || '127.0.0.1',
      userAgent: request.headers['user-agent'] || 'Unknown Agent',
      responseStatus: statusCode,
      latencyMs: latency
    };

    // Trigger asynchronous audit persistence
    this.auditService.log(logEntry);
  }

  /**
   * Remove critical vectors from payloads before logging (Anti-Leaking protection)
   */
  private sanitizeBody(body: any): any {
    if (!body || typeof body !== 'object') return body;
    
    const clone = { ...body };
    const restrictedKeys = ['password', 'passwordConfirm', 'oldPassword', 'newPassword', 'token', 'refreshToken', 'accessToken', 'clientSecret', 'cvv', 'pinCode'];
    
    for (const key of Object.keys(clone)) {
      if (restrictedKeys.some(rk => key.toLowerCase().includes(rk))) {
        clone[key] = '********';
      } else if (typeof clone[key] === 'object') {
        clone[key] = this.sanitizeBody(clone[key]);
      }
    }
    return clone;
  }
}
