import { Injectable } from '@nestjs/common';
import {ReferenceNumberRepository} from "../repositories/reference_number.repository";

@Injectable()
export class ReferenceNumberService {
    constructor(private readonly referenceNumberRepository: ReferenceNumberRepository){}

    async findByReferenceNumber(referenceNumber: string) {
        return await this.referenceNumberRepository.findByReferenceNumber(referenceNumber);
    }
}