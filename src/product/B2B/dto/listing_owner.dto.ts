import {IsNotEmpty, IsArray} from 'class-validator';

export class ListingOwnerDto {
    @IsNotEmpty()
    @IsArray()
    ids: string;

    @IsNotEmpty()
    @IsNotEmpty()
    userId: string;
}
