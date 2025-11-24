import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';


export class ErrorHandlerUtil {

  static handleDatabaseError(error: any): never {
    if (error instanceof QueryFailedError) {
      if (
        error.message.includes('duplicate key') ||
        error.message.includes('23505')
      ) {
        throw new ConflictException(
          'A record with the same unique identifier already exists',
        );
      }
      if (
        error.message.includes('foreign key') ||
        error.message.includes('23503')
      ) {
        throw new BadRequestException('Referenced entity does not exist');
      }
      if (
        error.message.includes('check constraint') ||
        error.message.includes('23514')
      ) {
        throw new BadRequestException(
          'Data validation failed on database constraint',
        );
      }
      if (
        error.message.includes('not null') ||
        error.message.includes('23502')
      ) {
        throw new BadRequestException('Required field is missing');
      }
    }
    if (error.name === 'EntityNotFoundError') {
      throw new NotFoundException('The requested entity does not exist');
    }
    throw new InternalServerErrorException(`${error.message}`)

  }

  static handleServiceError(error: any, message?: string): never {
    if (
      error instanceof BadRequestException ||
      error instanceof NotFoundException ||
      error instanceof ConflictException ||
      error instanceof UnauthorizedException ||
      error instanceof ForbiddenException
    ) {
      throw error;
    }
    throw new InternalServerErrorException(`${error.message}`);
  }


  static handleControllerError(error: any, message?: string): never {
    if (
      error instanceof BadRequestException ||
      error instanceof NotFoundException ||
      error instanceof ConflictException ||
      error instanceof UnauthorizedException ||
      error instanceof ForbiddenException ||
      error instanceof InternalServerErrorException
    ) {
      throw error;
    }
    if(message && error.message){
      throw new InternalServerErrorException(`${message}: ${error.message}`);
    }
    else{
      throw new InternalServerErrorException();
    }
  }



}
