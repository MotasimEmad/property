import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from "class-validator";

export class FilterListingDto {
    @ApiPropertyOptional({ example: 1, description: 'Page number' })
    @IsOptional()
    page: number;

    @ApiPropertyOptional({ example: 20, description: 'Items per page' })
    @IsOptional()
    limit: number;

    @ApiPropertyOptional({ example: '1,2', description: 'Number of bedrooms (comma-separated)' })
    @IsOptional()
    bedrooms: number;

    @ApiPropertyOptional({ example: '1,2', description: 'Number of bathrooms (comma-separated)' })
    @IsOptional()
    bathrooms: number;

    @ApiPropertyOptional({ example: '1,2', description: 'Furnishing options' })
    @IsOptional()
    furnishing?: number;

    @ApiPropertyOptional({ example: '1', description: 'Rent payment frequency' })
    @IsOptional()
    rent_is_paid?: number;

    @ApiPropertyOptional({ example: '1', description: 'Rent payment frequency' })
    @IsOptional()
    paid_by?: number;

    @ApiPropertyOptional({ example: '1', description: 'Sale type' })
    @IsOptional()
    sale_type?: number;

    @ApiPropertyOptional({ example: '1', description: 'Handover date' })
    @IsOptional()
    handover?: number;

    @ApiPropertyOptional({ example: '1', description: 'Pre-handover payment info' })
    @IsOptional()
    pre_handover_payment?: number;

    @ApiPropertyOptional({ example: 50000, description: 'Minimum price' })
    @IsOptional()
    min_price?: number;

    @ApiPropertyOptional({ example: 150000, description: 'Maximum price' })
    @IsOptional()
    max_price?: number;

    @ApiPropertyOptional({ example: 500, description: 'Minimum area in sqft' })
    @IsOptional()
    min_area?: number;

    @ApiPropertyOptional({ example: 2000, description: 'Maximum area in sqft' })
    @IsOptional()
    max_area?: number;

    @ApiPropertyOptional({ example: 'newest-to-oldest', description: 'Sort field (e.g. newest-to-oldest, oldest-to-newest, price-high-to-low, price-low-to-high)' })
    @IsOptional()
    sort?: string;

    @ApiPropertyOptional({ example: '1', description: 'Category ID' })
    @IsOptional()
    category_id?: number;

    @ApiPropertyOptional({ example: '1', description: 'City ID' })
    @IsOptional()
    city_id?: number;

    @ApiPropertyOptional({ example: '1', description: 'Occupancy status' })
    @IsOptional()
    occupancy_status?: number;

    @ApiPropertyOptional({ example: '1', description: 'Ownership status' })
    @IsOptional()
    ownership_status?: number;

    @ApiPropertyOptional({ example: '1', description: 'Minimum contract period' })
    @IsOptional()
    minimum_contract_period?: number;

    @ApiPropertyOptional({ example: '1', description: 'Vacating notice period' })
    @IsOptional()
    vacating_notice_period?: number;

    @ApiPropertyOptional({ example: '1', description: 'Maintenance fee' })
    @IsOptional()
    maintenance_fee?: number;

    @ApiPropertyOptional({ example: '1', description: 'User ID' })
    @IsOptional()
    user_id?: number;

    @ApiPropertyOptional({ example: '1', description: 'Rent type' })
    @IsOptional()
    rent_type?: number;

    @ApiPropertyOptional({ example: 'ABC123', description: 'Property reference number' })
    @IsOptional()
    property_reference_number?: string;

    @ApiPropertyOptional({ example: '1', description: 'Permit status' })
    @IsOptional()
    permit_status?: number;

    @ApiPropertyOptional({ example: 'monthly', description: 'Rent frequency' })
    @IsOptional()
    rent_frequency?: string;
}