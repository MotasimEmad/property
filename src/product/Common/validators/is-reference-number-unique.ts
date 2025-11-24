import { Injectable } from '@nestjs/common';
import { ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';
import {ReferenceNumberService} from "../services/reference_number.service";

@ValidatorConstraint({ async: true })
@Injectable()
export class IsReferenceNumberUnique implements ValidatorConstraintInterface {
    constructor(private readonly referenceNumberService: ReferenceNumberService) {}

    async validate(referenceNumber: string): Promise<boolean> {
        const existingRecord = await this.referenceNumberService.findByReferenceNumber(referenceNumber);
        return !existingRecord;
    }

    defaultMessage(args: ValidationArguments) {
        return `Reference number "${args.value}" is already in use!`;
    }
}

