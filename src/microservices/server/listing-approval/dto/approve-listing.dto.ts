import { IsNotEmpty, IsString } from 'class-validator';

export class ApproveListingDto {
    @IsNotEmpty()
    @IsString()
    product_mirror_id: string;

    @IsNotEmpty()
    @IsString()
    status: string;
}
