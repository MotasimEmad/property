import { IsNotEmpty, IsNumber, IsString, IsArray, IsOptional, IsBoolean, ValidateIf, ArrayMinSize, ValidateNested, Matches } from "class-validator";
import { DocumentDto, MediaDto } from "./media.dto";
import {
    isAnyRentalPropertyDefined,
    isAnyBuyPropertyDefined,
    isAnyOffPlanPropertyDefined,
    isAnyBuildingDetailsPropertyDefined,
    isAnyFeaturesDetailsPropertyDefined
} from "../utils/property-validators.util";
import { ApiProperty } from "@nestjs/swagger";

export class CreateListingDto {
    @ApiProperty({ description: 'Media array of objects', required: true })
    @IsNotEmpty({ message: 'Media array is required.' })
    @IsArray({ message: 'Media must be an array.' })
    @ArrayMinSize(1, { message: 'At least one media item is required.' })
    at_media: MediaDto[];

    @ApiProperty({ description: "Documents array of objects", required: false })
    @IsOptional()
    @IsArray({ message: 'Documents must be an array.' })
    at_documents: DocumentDto[]

    @ApiProperty({ description: "amenities (conditional)", example: [1, 2, 3], required: false })
    @IsOptional()
    @IsArray({ message: 'amenities must be an array.' })
    amenities: number[] | string[];

    @ApiProperty({ description: "Category path id (e.g. 1, 2, 3)", example: 1, required: true })
    @IsNotEmpty()
    @IsNumber()
    category_path_id: number;

    @ApiProperty({ description: "Listing owner ID (optional)", example: "doe123", required: false })
    @IsOptional()
    @IsString()
    at_listing_owner_id: string;

    @ApiProperty({ description: "Reference number", example: "REF123456", required: true })
    @IsNotEmpty()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in reference number',
    })
    at_reference_number: string;

    @ApiProperty({ description: "Listing title", example: "Luxurious 3BR Apartment", required: true })
    @IsNotEmpty({message: 'Title is required.'})
    @IsString({message: 'Title must be a string.'})
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in title',
    })
    at_title: string;

    @ApiProperty({ description: "Listing title in Arabic", example: "مميز 3BR شقة", required: false })
    @IsOptional()
    @IsString({message: 'Arabic title must be a string.'})
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in Arabic title',
    })
    at_title_ar: string;

    @ApiProperty({ description: "Description of the property", example: "A beautiful and spacious apartment...", required: true })
    @IsNotEmpty({ message: 'Description is required.' })
    @IsString({ message: 'Description must be a string.' })
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in description',
    })
    at_description: string;

    @ApiProperty({ description: "Description of the property in Arabic", example: "شقة جميلة وواسعة...", required: false })
    @IsOptional()
    @IsString({message: 'Arabic description must be a string.'})
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in description',
    })
    at_description_ar: string;

    @ApiProperty({ description: "Area in square feet/meters", example: 1200, required: true })
    @IsNotEmpty()
    @IsNumber()
    area: number;

    @ApiProperty({ description: "Price of the listing", example: 1000000, required: true })
    @IsOptional()
    @IsNumber()
    price: number;

    @ApiProperty({ description: "Price currency of the listing", example: "AED", required: false })
    @IsOptional()
    @IsString()
    currency: string;

    @ApiProperty({ description: "Property type", example: 1, required: true })
    @IsOptional()
    @IsNumber()
    property_type: number;

    @ApiProperty({ description: "Property type", example: true, required: true })
    @IsOptional()
    @IsBoolean()
    at_property_business_center: boolean;

    @ApiProperty({ description: "Occupancy status (conditional)", example: 1, required: true })
    @IsOptional()
    @IsNumber()
    occupancy_status?: number;

    @ApiProperty({ description: "Other facilities", example: "Gym, Swimming Pool", required: true })
    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in facilities description',
    })
    at_other_facilities: string;

    // Rental details
    @ApiProperty({ description: "Rent frequency (conditional)", example: 1, required: false })
    @ValidateIf(o => isAnyRentalPropertyDefined(o))
    @IsNumber()
    rent_frequency?: number;

    @ApiProperty({ description: "Minimum contract period (conditional)", example: 12, required: true })
    @ValidateIf(o => isAnyRentalPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    at_minimum_contract_period?: number;

    @ApiProperty({ description: "Vacating notice period (conditional)", example: 30, required: true })
    @ValidateIf(o => isAnyRentalPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    at_vacating_notice_period?: number;

    @ApiProperty({ description: "Maintenance fee (conditional)", example: 1000, required: true })
    @ValidateIf(o => isAnyRentalPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    at_maintenance_fee?: number;

    @ApiProperty({ description: "Paid by (conditional)", example: 1, required: true })
    @ValidateIf(o => isAnyRentalPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    paid_by?: number;

    @ApiProperty({ description: "Rent paid (conditional)", example: 1, required: true })
    @ValidateIf(o => isAnyRentalPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    rent_is_paid?: number;

    // Buy details
    @ApiProperty({ description: "Financing available (conditional)", example: 1, required: true })
    @ValidateIf(o => isAnyBuyPropertyDefined(o))
    @IsNotEmpty()
    @IsNumber()
    financing_availability?: number;

    @ApiProperty({ description: "Financing institute names (conditional)", example: "Bank A, Bank B", required: true })
    @ValidateIf(o => isAnyBuyPropertyDefined(o))
    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in financing institute names',
    })
    at_financing_institute_names?: string;

    // Off-plan details
    @ApiProperty({ description: "Expected completion date (conditional)", example: "2025-12-01", required: false })
    @ValidateIf(o => isAnyOffPlanPropertyDefined(o))
    @IsNotEmpty()
    at_expected_completion_date?: Date;

    @ApiProperty({ description: "Sale type (conditional)", example: 2, required: true })
    @ValidateIf(o => isAnyOffPlanPropertyDefined(o))
    @IsNotEmpty()
    @IsNumber()
    sale_type?: number;

    @ApiProperty({ description: "Project completion (conditional)", example: 2, required: true })
    @ValidateIf(o => isAnyOffPlanPropertyDefined(o))
    @IsNotEmpty()
    @IsNumber()
    project_completion?: number;

    @ApiProperty({ description: "Project status (conditional)", example: 2, required: true })
    @ValidateIf(o => isAnyOffPlanPropertyDefined(o))
    @IsNotEmpty()
    @IsNumber()
    project_status?: number;

    @ApiProperty({ description: "Handover (conditional)", example: 2, required: true })
    @ValidateIf(o => isAnyOffPlanPropertyDefined(o))
    @IsNotEmpty()
    @IsNumber()
    handover?: number;

    @ApiProperty({ description: "Pre handover payment (conditional)", example: 2, required: true })
    @ValidateIf(o => isAnyOffPlanPropertyDefined(o))
    @IsNotEmpty()
    @IsNumber()
    pre_handover_payment?: number;

    @ApiProperty({ description: "DLD waiver (conditional)", example: 1, required: false })
    @IsOptional()
    @IsNumber()
    dld_waiver?: number;

    @ApiProperty({ description: "Original price (conditional)", example: 1500000, required: false })
    @IsOptional()
    @IsNumber()
    at_original_price?: number;

    @ApiProperty({ description: "Amount paid so far (conditional)", example: 300000, required: false })
    @IsOptional()
    @IsNumber()
    at_amount_paid_so_far?: number;

    // Building details
    @ApiProperty({ description: "Completion year (conditional)", example: 2020, required: true })
    @IsOptional()
    @IsNumber()
    at_completion_year?: number;

    @ApiProperty({ description: "Flooring type (conditional)", example: "Marble", required: false })
    @ValidateIf(o => isAnyBuildingDetailsPropertyDefined(o))
    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in flooring description',
    })
    at_flooring?: string;

    @ApiProperty({ description: "Number of elevators (conditional)", example: 3, required: false })
    @ValidateIf(o => isAnyBuildingDetailsPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    at_elevators_in_building?: number;

    @ApiProperty({ description: "Total floors (conditional)", example: 20, required: false })
    @ValidateIf(o => isAnyBuildingDetailsPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    at_total_floors?: number;

    @ApiProperty({ description: "View from the property (conditional)", example: "Sea view", required: false })
    @ValidateIf(o => isAnyBuildingDetailsPropertyDefined(o))
    @IsOptional()
    @IsString()
      @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in view description',
    })
    at_view?: string;

    @ApiProperty({ description: "Floor number (conditional)", example: "5", required: false })
    @ValidateIf(o => isAnyBuildingDetailsPropertyDefined(o))
    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in floor description',
    })
    at_floor?: string;

    @ApiProperty({ description: "Parking spaces (conditional)", example: 2, required: false })
    @ValidateIf(o => isAnyBuildingDetailsPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    at_parking_spaces?: number;

    @ApiProperty({ description: "Has service elevator (conditional)", example: true, required: false })
    @ValidateIf(o => isAnyBuildingDetailsPropertyDefined(o))
    @IsOptional()
    @IsBoolean()
    service_elevator?: boolean;

    @ApiProperty({ description: "Has prayer room (conditional)", example: false, required: false })
    @ValidateIf(o => isAnyBuildingDetailsPropertyDefined(o))
    @IsOptional()
    @IsBoolean()
    prayer_room?: boolean;

    @ApiProperty({ description: "Has reception/waiting room (conditional)", example: true, required: false })
    @ValidateIf(o => isAnyBuildingDetailsPropertyDefined(o))
    @IsOptional()
    @IsBoolean()
    reception_waiting_room?: boolean;

    // Features details
    @ApiProperty({ description: "Other main features (conditional)", example: "Swimming pool", required: false })
    @ValidateIf(o => isAnyFeaturesDetailsPropertyDefined(o))
    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in other main features description',
    })
    at_other_main_features?: string;

    @ApiProperty({ description: "Pet policy (conditional)", example: 1, required: false })
    @ValidateIf(o => isAnyFeaturesDetailsPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    pet_policy?: number;

    @ApiProperty({ description: "Other rooms in the property (conditional)", example: "Study, Maid's room", required: false })
    @ValidateIf(o => isAnyFeaturesDetailsPropertyDefined(o))
    @IsOptional()
    @IsString()
       @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in other rooms description',
    })
    at_other_rooms?: string;

    @ApiProperty({ description: "ATM facility (conditional)", example: false, required: false })
    @ValidateIf(o => isAnyFeaturesDetailsPropertyDefined(o))
    @IsOptional()
    @IsBoolean()
    atm_facility?: boolean;

    @ApiProperty({ description: "Land area (conditional)", example: 500, required: false })
    @ValidateIf(o => isAnyFeaturesDetailsPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    at_land_area?: number;

    @ApiProperty({ description: "Maid's room (conditional)", example: true, required: false })
    @ValidateIf(o => isAnyFeaturesDetailsPropertyDefined(o))
    @IsOptional()
    @IsBoolean()
    maids_rooms?: boolean;

    @ApiProperty({ description: "Number of bedrooms (conditional)", example: 3, required: false })
    @ValidateIf(o => isAnyFeaturesDetailsPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    bedrooms?: number;

    @ApiProperty({ description: "Number of bathrooms (conditional)", example: 2, required: false })
    @ValidateIf(o => isAnyFeaturesDetailsPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    bathrooms?: number;

    @ApiProperty({ description: "Furnishing status (conditional)", example: 1, required: false })
    @ValidateIf(o => isAnyFeaturesDetailsPropertyDefined(o))
    @IsOptional()
    @IsNumber()
    furnishing?: number;

    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in nearby school description',
    })
    at_nearby_school?: string;

    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in nearby hospital description',
    })
    at_nearby_hospital?: string;

    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in nearby shopping mall description',
    })
    at_nearby_shopping_mall?: string;

    @IsOptional()
    @IsNumber()
    at_distance_from_airport?: number;

    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in nearby public transport description',
    })
    at_nearby_public_transport?: string;

    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in other nearby places description',
    })
    at_other_nearby_places?: string;

    @IsOptional()
    @IsNumber()
    at_unit_number: number;

    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in address',
    })
    address: string;

    @IsOptional()
    @IsString()
    @Matches(/^(?:(?![😀-🙏🌀-🗿🚀-🛸🇦-🇿]).)*$/u, {
        message: 'Emojis are not allowed in additional address',
    })
    additional_address: string;

    @IsOptional()
    @IsNumber()
    address_id: number;

    @IsOptional()
    @IsNumber()
    location_id: number;

    @IsNotEmpty()
    @IsString()
    at_permit_number: string;

    @IsOptional()
    @IsString()
    status: string;

    @IsOptional()
    @IsBoolean()
    auto_renew: boolean;

    @IsOptional()
    @IsBoolean()
    is_featured: boolean;

    @IsOptional()
    created_at: string;
}