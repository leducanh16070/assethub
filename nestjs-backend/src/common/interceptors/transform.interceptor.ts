import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  timestamp: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    const httpCtx = context.switchToHttp();
    const response = httpCtx.getResponse();
    
    // Customize success response code dynamic message details
    const message = response.locals?.message || 'Yêu cầu thực hiện thành công.';

    return next.handle().pipe(
      map(data => ({
        success: true,
        data: data || null,
        message,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
