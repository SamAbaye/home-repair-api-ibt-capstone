import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

type RequestWithId = Request & { requestId?: string };

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<RequestWithId>();
    const status =
        exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const body =
        exception instanceof HttpException ? exception.getResponse() : undefined;

    let message: string | string[];

    if (status >= 500) {
        message = 'Internal server error';
    } else if (typeof body === 'string') {
        message = body;
    } else if (
        typeof body === 'object' &&
        body !== null &&
        'message' in body &&
        (typeof body.message === 'string' || Array.isArray(body.message))
    ) {
        message = body.message;
    } else {
        message = 'Request failed';
    }

    this.logger.error(
        `${request.method} ${request.originalUrl} failed with status ${status}`,
        exception instanceof Error ? exception.stack : undefined,
    );

    response.status(status).json({
        statusCode: status,
        message,
        timestamp: new Date().toISOString(),
        path: request.originalUrl,
        requestId: request.requestId,
    });
    }
}