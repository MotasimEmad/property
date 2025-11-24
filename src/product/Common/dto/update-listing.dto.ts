import { PartialType, ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateListingDto } from './create-listing.dto';
import {IsArray, IsNotEmpty, IsNumber, IsOptional, IsString} from 'class-validator';

export class UpdateListingDto extends PartialType(CreateListingDto) {
    @IsNotEmpty()
    @IsNumber()
    @ApiProperty({ description: 'ID of the listing to update', example: 123 })
    id: number;

    @IsOptional()
    @IsArray()
    @ApiPropertyOptional({
        description: 'Array of media IDs to be deleted from the listing',
        type: [Number],
        example: [101, 102, 103],
    })
    deleted_media?: number[];

    @IsOptional()
    @IsArray()
    @ApiPropertyOptional({
        description: 'Array of nearby place IDs to be deleted',
        type: [Number],
        example: [1, 5],
    })
    deleted_near_by?: number[];
}
