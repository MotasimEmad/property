import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, any> {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const ctx = context.switchToHttp();
        const res = ctx.getResponse();

        // 🛡 Skip transformation if response already handled (e.g., res.end() used)
        if (res.headersSent) {
            return next.handle();
        }

        return next.handle().pipe(
            map((response: any) => {
                const statusCode = res.statusCode;

                const baseResponse = {
                    success: statusCode < 400,
                    message: response?.message ?? null,
                    data: response?.data ?? null,
                    pagination: response?.pagination ?? null,
                    sort_by: response?.sort_by ?? null,
                };

                // Filter out keys with null or undefined values
                const filteredResponse = Object.fromEntries(
                    Object.entries(baseResponse).filter(
                        ([_, value]) => value !== null && value !== undefined,
                    ),
                );

                return filteredResponse;
            }),
        );
    }
}
