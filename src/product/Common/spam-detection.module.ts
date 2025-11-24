import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SpamDetectionService } from './services/spam-detection.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
    }),
  ],
  providers: [SpamDetectionService],
  exports: [SpamDetectionService],
})
export class SpamDetectionModule {}
