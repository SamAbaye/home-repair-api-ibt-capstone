import {
    CallHandler,
    ExecutionContext,
    Injectable,
    Logger,
    NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { finalize } from 'rxjs';

type RequestWithId = Request & { requestId?: string };

@Injectable()
export class RequestTimeInterceptor implements NestInterceptor {
    private readonly logger = new Logger(RequestTimeInterceptor.name);

    intercept(context: ExecutionContext, next: CallHandler) {
        const request = context.switchToHttp().getRequest<RequestWithId>();
        const startedAt = Date.now();

        return next.handle().pipe(
        finalize(() => {
            this.logger.log(
            `${request.method} ${request.originalUrl} took ${
                Date.now() - startedAt
            }ms; requestId=${request.requestId ?? 'unassigned'}`,
            );
        }),
        );
    }
}
