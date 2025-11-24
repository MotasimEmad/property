import { Test, TestingModule } from '@nestjs/testing';
import { B2CListingService } from './services/b2-c-listing.service';

describe('BtoCService', () => {
  let service: B2CListingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [B2CListingService],
    }).compile();

    service = module.get<B2CListingService>(B2CListingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
