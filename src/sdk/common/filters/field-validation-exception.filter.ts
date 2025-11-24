import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class FieldValidationExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(FieldValidationExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    
    // Get the exception response
    const exceptionResponse = exception.getResponse() as any;
    
    this.logger.debug(`Exception response: ${JSON.stringify(exceptionResponse)}`);
    
    // Check if the exception has our field error format
    if (exceptionResponse && typeof exceptionResponse === 'object' && exceptionResponse.error) {
      // Field-specific error format
      this.logger.debug(`Field validation errors: ${JSON.stringify(exceptionResponse.error)}`);
      
      response.status(status).json({
        success: false,
        statusCode: status,
        error: exceptionResponse.error,
      });
    } 
    // Handle vanilla BadRequestException with message array from class-validator
    else if (exceptionResponse && 
             typeof exceptionResponse === 'object' && 
             exceptionResponse.message && 
             Array.isArray(exceptionResponse.message)) {
      
      const errorObj = {};
      
      
      // Process each message and map to field
      exceptionResponse.message.forEach(msg => {
        // Check if this is an emoji validation error
        if (msg.includes('Emojis are not allowed')) {
          // Extract field name from the message
          const fieldMatch = msg.match(/in\s+(\w+)$/);
          if (fieldMatch && fieldMatch[1]) {
            const fieldName = fieldMatch[1].toLowerCase();
            // Map common field names
            if (fieldName === 'title') {
              errorObj['at_title'] = msg;
            } else if (fieldName === 'arabic title') {
              errorObj['at_title_ar'] = msg;
            } else if (fieldName === 'description') {
              errorObj['at_description'] = msg;
            } else {
              // Try to construct the field name with at_ prefix
              errorObj[`at_${fieldName.replace(/\s+/g, '_')}`] = msg;
            }
          } else {
            // If we can't extract a field name, use general
            errorObj['general'] = msg;
          }
        }
        // Handle gibberish validation errors
        else if (msg.includes('gibberish text')) {
          const fieldMatch = msg.match(/^(\w+)\s+description/);
          if (fieldMatch && fieldMatch[1]) {
            const fieldName = fieldMatch[1].toLowerCase();
            errorObj[`at_${fieldName}`] = msg;
          } else {
            errorObj['general'] = msg;
          }
        }
        else {
          // For other errors, try to extract field name or use general
          const fieldMatch = msg.match(/^([a-zA-Z0-9_]+)\s+(.+)$/);
          if (fieldMatch) {
            errorObj[fieldMatch[1]] = fieldMatch[2];
          } else {
            errorObj['general'] = msg;
          }
        }
      });
      
      this.logger.debug(`Formatted error object: ${JSON.stringify(errorObj)}`);
      
      response.status(status).json({
        success: false,
        statusCode: status,
        error: errorObj,
      });
    }
    else {
      // Standard error format
      const message = typeof exceptionResponse === 'object' 
        ? exceptionResponse.message || 'Internal error'
        : exception.message;
      
      response.status(status).json({
        success: false,
        statusCode: status,
        message: message,
        error: exception.name || 'Error',
      });
    }
  }
}
