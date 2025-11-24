import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(BadRequestException)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const messages = {};

    if (
      typeof exceptionResponse === 'object' &&
      'message' in exceptionResponse
    ) {
      const rawMessages = exceptionResponse['message'];

      if (Array.isArray(rawMessages)) {
        for (const err of rawMessages) {
          const [field, ...rest] = err.split(' ');
          const msg = rest.join(' ');
          if (!messages[field]) {
            messages[field] = msg;
          }
        }
      } else if (typeof rawMessages === 'string') {
        messages['general'] = rawMessages;
      }
    } else if (typeof exceptionResponse === 'string') {
      messages['general'] = exceptionResponse;
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      errors: messages,
      data: null,
    });
  }
}


