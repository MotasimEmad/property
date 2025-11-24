import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from "@nestjs/common";
import { Response } from "express";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const responseData = exception.getResponse();

      return response.status(status).json({
        success: false,
        ...(typeof responseData === 'string' ? { message: responseData } : responseData),
        data: null,
      });
    }

    return response.status(500).json({
      success: false,
      message: 'Internal Server Error',
      data: null,
    });
  }
}
