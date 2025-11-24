import { Injectable, PipeTransform, BadRequestException, Logger } from '@nestjs/common';
import { SpamDetectionService } from '../../../product/Common/services/spam-detection.service';

@Injectable()
export class SpamDetectionPipe implements PipeTransform {
  private readonly logger = new Logger(SpamDetectionPipe.name);

  constructor(private readonly spamService: SpamDetectionService) {}

  async transform(value: any) {
    this.logger.debug('Running spam detection validation on incoming data');
    
    if (!value || typeof value !== 'object') {
      return value;
    }

    // Perform spam check
    try {
      await this.spamService.checkSpam(value);
    } catch (error) {
      // Re-throw BadRequestException from spam service
      if (error instanceof BadRequestException) {
        throw error;
      }
      // For other errors, log but don't block
      this.logger.error(`Error in spam detection pipe: ${error.message}`, error.stack);
    }

    return value;
  }
}
