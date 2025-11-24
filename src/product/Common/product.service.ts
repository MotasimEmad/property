import {Injectable} from '@nestjs/common';
import {ReferenceNumberRepository} from "./repositories/reference_number.repository";
import {ConfigService} from "@nestjs/config";
import {firstValueFrom} from "rxjs";
import {HttpService} from "@nestjs/axios";

@Injectable()
export class ProductService {
  constructor(
      private readonly httpService: HttpService,
      private readonly configService: ConfigService,
      private readonly referenceNumberRepository: ReferenceNumberRepository
  ){}

  async generateReferenceNumber() {
    return await this.referenceNumberRepository.generateReferenceNumber();
  }

  async getRealEstateAgencies() {
    const userServiceBaseUrl = this.configService.get<string>('USER_SERVICE_BASE_URL');
    const url = `${userServiceBaseUrl}/auth/get_real_estate_agencies`;

    try {
      const response = await firstValueFrom(this.httpService.get(url));
      return response.data;
    } catch (error) {
      // Optional: Better error handling depending on the structure
      throw new Error(`Failed to fetch agencies: ${error.message}`);
    }
  }
}
