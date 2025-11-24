import {Repository} from "typeorm";
import {Injectable} from "@nestjs/common";
import {InjectRepository} from "@nestjs/typeorm";
import {Listing} from "../entities/listing.entity";
import * as crypto from 'crypto';

@Injectable()
export class ReferenceNumberRepository {
    constructor(
        @InjectRepository(Listing) private listingEntityRepository: Repository<Listing>,
    ) {}

    async findByReferenceNumber(referenceNumber: string): Promise<any> {
        return await this.listingEntityRepository
            .createQueryBuilder('property')
            .where('property.at_reference_number = :referenceNumber', { referenceNumber })
            .getOne();
    }

    async generateReferenceNumber() {
        let reference: string;
        let exists: boolean;

        do {
            const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
            reference = `PR-${randomPart}`;
            exists = await this.listingEntityRepository.findOne({ where: { at_reference_number: reference } }) !== null;
        } while (exists);

        return reference;
    }
}
