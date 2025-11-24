import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { TransformInterceptor } from './sdk/common/interceptors/transform.interceptor';
import * as bodyParser from 'body-parser';
import { HttpExceptionFilter } from './sdk/common/filters/http-exception.filter';
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { GlobalHttpExceptionFilter } from './sdk/common/filters/global-exception.filter';
import { FieldValidationExceptionFilter } from './sdk/common/filters/field-validation-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'properties',
      protoPath: 'src/proto/server/properties.proto',
      url: `0.0.0.0:${process.env.GRPC_PORT}`,
      loader: {
        keepCase: true,
        longs: String,
        enums: String,
        defaults: true,
        oneofs: true,
      },
    },
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
      // Enable detailed error messages
      disableErrorMessages: false,
      // Return validation errors directly
      exceptionFactory: (errors) => {
        // Create an error object with field-specific errors
        const errorObj = {};
        
        errors.forEach((error) => {
          if (!error.constraints) return;
          
          // Get the property name (field) with error
          const field = error.property;
          
          // Get all error messages for this field
          const errorMessages = Object.values(error.constraints);
          
          // Prioritize "required" errors over other validation errors
          const requiredError = errorMessages.find(msg => 
            msg.includes('should not be empty') ||
            msg.includes('required') || 
            msg.includes('must be')
          );
          
          if (requiredError) {
            // Use the original property name for required errors
            errorObj[field] = requiredError;
          }
          // If no required error, check for emoji or other validation errors
          else {
            // For each error message
            for (const message of errorMessages) {
              // Check if this is an emoji validation error
              if (message.includes('Emojis are not allowed')) {
                // Map the field name correctly by adding 'at_' prefix if missing
                const fieldName = field.startsWith('at_') ? field : `at_${field}`;
                errorObj[fieldName] = message;
              }
              // If it contains gibberish text error
              else if (message.includes('gibberish text')) {
                const fieldName = field.startsWith('at_') ? field : `at_${field}`;
                errorObj[fieldName] = message;
              }
              // For any other validation error
              else {
                // Use the original property name
                errorObj[field] = message;
              }
              
              // We only use the first applicable error message for each field
              break;
            }
          }
        });
        
        // Return a BadRequestException with our custom format
        return new BadRequestException({
          error: errorObj
        });
      }
    }),
  );

  app.useGlobalInterceptors(new TransformInterceptor());
  
  // Order of filters is important - most specific first, most general last
  app.useGlobalFilters(new FieldValidationExceptionFilter()); // Handles both validation and field-specific errors
  app.useGlobalFilters(new HttpExceptionFilter());           // For other HTTP exceptions
  app.useGlobalFilters(new GlobalHttpExceptionFilter());     // Last for any remaining exceptions

  // Enable CORS for all origins
  app.enableCors({
    origin: '*', // This allows all origins
  });

  // Increase payload size
  app.use(bodyParser.json({ limit: '100mb' }));
  app.use(bodyParser.urlencoded({ limit: '100mb', extended: true }));

  // Start all microservices
  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3001);

}
bootstrap();
