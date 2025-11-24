import { IsNotEmpty, IsArray, IsEnum } from 'class-validator';
import { ListingStatusEnum } from 'src/product/Common/enums/listing.status.enum';

export class DeactivateListingsDto {
    @IsNotEmpty()
    @IsArray()
    ids: [];

    @IsNotEmpty()
    @IsEnum(ListingStatusEnum)
    status: ListingStatusEnum
}