import {BadRequestException, HttpException, HttpStatus, Injectable, Logger, NotFoundException} from "@nestjs/common";
import { DataSource, In, Not, Repository } from "typeorm";
import { Listing } from "../../Common/entities/listing.entity";
import { ListingRentalDetails } from "../../Common/entities/listing-rental-details.entity";
import { ListingBuildingDetails } from "../../Common/entities/listing-building-details.entity";
import { ListingBuyDetails } from "../../Common/entities/listing-buy-details.entity";
import { ListingFeatures } from "../../Common/entities/listing-features.entity";
import { ListingNearByPlaces } from "../../Common/entities/listing-near-by-places.entity";
import { ListingMedia } from "../../Common/entities/listing-media.entity";
import {
    isAnyBuildingDetailsPropertyDefined,
    isAnyBuyPropertyDefined, isAnyFeaturesDetailsPropertyDefined,
    isAnyRentalPropertyDefined
} from "../../Common/utils/property-validators.util";
import { Options } from "../../../sdk/core/entity/filters/option.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { CategoryPath } from "../../../sdk/core/entity/category/category-path.entity";
import { Request } from 'express';
import { ListingStatusEnum } from "../../Common/enums/listing.status.enum";
import { ListingMaterialized } from "../../Common/entities/listing.materialized.entity";
import { ConfigService } from "@nestjs/config";
import { ListingLeads } from "../../B2B/entities/listing-leads.entity";
import { ListingMicroService } from "../../../microservices/client/listing/listing-microservices.service";
import { HelperService } from "src/product/Common/services/helper.service";
import * as process from "node:process";
import { ElasticsearchService } from "@nestjs/elasticsearch";
import {CoinsCheckService} from "../../../microservices/client/coins/coins-check.service";
import {ListingDatesDetails} from "../../Common/entities/listing-dates-details.entity";

@Injectable()
export class B2CListingRepository {
    constructor(
        private readonly configService: ConfigService,
        private dataSource: DataSource,
        @InjectRepository(Listing) private listingRepository: Repository<Listing>,
        @InjectRepository(ListingDatesDetails) private listingDatesDetailsRepository: Repository<ListingDatesDetails>,
        @InjectRepository(ListingLeads) private listingLeadsRepository: Repository<ListingLeads>,
        private readonly listingMicroservicesService: ListingMicroService,
        private readonly helperService: HelperService,
        private readonly elasticsearchService: ElasticsearchService,
        private readonly coinsCheckService: CoinsCheckService
    ) { }

    async listingEditMode(id: number) {
        return await this.listingRepository.findOne({
            where: { id }
        });
    }

    async getPropertyCategories(pathSegments: any) {
        const categoryPathSlug = pathSegments.join('.');

        const categoryPathRepo = this.dataSource.getRepository(CategoryPath);

        const categoryPath = await categoryPathRepo
            .createQueryBuilder('categoryPath')
            .select('categoryPath.id')
            .where('categoryPath.path = :path', { path: categoryPathSlug })
            .getOne();

        if (!categoryPath) {
            return { result: [] };
        }

        const subCategoryPaths = await categoryPathRepo
            .createQueryBuilder('categoryPath')
            .leftJoinAndSelect('categoryPath.category', 'category')
            .where('categoryPath.path <@ :path AND categoryPath.path != :path', { path: categoryPathSlug })
            .orderBy('nlevel(categoryPath.path)', 'ASC')
            .select([
                'categoryPath.id',
                'categoryPath.path',
                'categoryPath.category_id',
                'category.name',
            ])
            .getMany();

        return this.buildNestedCategoryTree(subCategoryPaths);
    }

    async updateApprovedProperty(id: number, data: any) {
        const propertyId = id;
        const result = await this.dataSource.transaction(async (manager) => {
            // Find the existing property to update
            const property = await manager.findOne(Listing, { where: { id: propertyId } });
            if (!property) {
                throw new HttpException('Property not found!.', HttpStatus.BAD_REQUEST);
            }

            // Calculate price format for product mirror
            let optionValue = '';

            if (data && data.rentalDetails && data.rentalDetails.rentFrequency && data.rentalDetails.rentFrequency.id) {
                const frequency = await this.dataSource.getRepository(Options).findOne({
                    where: { id: data.rentalDetails.rentFrequency.id }
                });
                optionValue = frequency?.value || '';
            }

            const formattedPrice = data.price?.toLocaleString('en-US');
            const price = `AED ${formattedPrice} ${optionValue}`.trim();

            const updateData: any = {
                ...data,
                updated_at: new Date(),
                currency: data.currency || property.currency,
                status: data.status,
            };

            // Handle entity relations properly
            if (data.category_path_id) {
                const categoryPath = await manager.findOne(CategoryPath, { where: { id: data.category_path_id } });
                if (categoryPath) {
                    updateData.categoryPath = categoryPath;
                }
            }

            if (data.property_type) {
                const propertyType = await manager.findOne(Options, { where: { id: data.property_type } });
                if (propertyType) {
                    updateData.propertyType = propertyType;
                }
            }

            if (data.occupancy_status) {
                const occupancyStatus = await manager.findOne(Options, { where: { id: data.occupancy_status } });
                if (occupancyStatus) {
                    updateData.occupancyStatus = occupancyStatus;
                }
            }

            // Update the existing property entity
            Object.assign(property, updateData);

            const documents = Array.isArray(data.at_documents)
                ? data.at_documents.map((doc: any) => ({
                    type: doc.type,
                    key: doc.data?.key || doc.key,
                    file_name: doc.data?.file_name || doc.file_name
                }))
                : [];

            const finalResult = { ...property, at_documents: documents }

            await manager.save(Listing, finalResult);
            const result = { property: finalResult };

            // Save media items inside the transaction
            if (Array.isArray(data.at_media)) {
                const existingMedia = await manager.delete(ListingMedia, { listing: { id: property.id } });
                if (existingMedia.raw && existingMedia.raw.length > 0) {
                    await this.helperService.deleteUrlFromS3(existingMedia.raw.map(media => media.original_url));
                    await this.helperService.deleteUrlFromS3(existingMedia.raw.map(media => media.thumbnail_url));
                    await this.helperService.deleteUrlFromS3(existingMedia.raw.map(media => media.processed_url));
                }

                for (const [index, s3key] of data.at_media.entries()) {
                    const { key } = s3key;
                    const extMatch = key.match(/\.[^/.]+$/);
                    const ext = extMatch ? extMatch[0] : '';
                    const baseUrl = ext ? key.slice(0, -ext.length) : key;
                    await manager.save(ListingMedia, {
                        original_url: key,
                        thumbnail_url: `${baseUrl}-thumb${ext}`,
                        processed_url: `${baseUrl}-wm${ext}`,
                        position: index + 1,
                        listing: property,
                    });
                }
            }

            // Handle media deletion
            if (Array.isArray(data.deleted_media) && data.deleted_media.length > 0) {
                for (const mediaId of data.deleted_media) {
                    const deletedMedia = await manager.findOne(ListingMedia, { where: { id: mediaId } });

                    if (deletedMedia) {
                        // Delete the media record from the database
                        await manager.delete(ListingMedia, { id: mediaId });
                        await this.helperService.deleteUrlFromS3(deletedMedia.original_url);
                        await this.helperService.deleteUrlFromS3(deletedMedia.thumbnail_url);
                        await this.helperService.deleteUrlFromS3(deletedMedia.processed_url);
                    }
                }
            }

            // Rental Property Update
            if (isAnyRentalPropertyDefined(data)) {
                const existingRentalDetails = await manager.findOne(ListingRentalDetails, {
                    where: { listing: { id: property.id } }
                });

                // Prepare rental details data with proper entity relations
                const rentalDetailsData: any = {
                    at_min_contract_period: data.at_minimum_contract_period,
                    at_vacating_notice_period: data.at_vacating_notice_period,
                    at_maintenance_fee: data.at_maintenance_fee
                };

                // Load entity relations properly
                if (data.rent_frequency) {
                    const rentFrequency = await manager.findOne(Options, { where: { id: data.rent_frequency } });
                    if (rentFrequency) {
                        rentalDetailsData.rentFrequency = rentFrequency;
                    }
                } else if (existingRentalDetails?.rentFrequency) {
                    rentalDetailsData.rentFrequency = existingRentalDetails.rentFrequency;
                }

                if (data.rent_is_paid) {
                    const rentIsPaid = await manager.findOne(Options, { where: { id: data.rent_is_paid } });
                    if (rentIsPaid) {
                        rentalDetailsData.rentIsPaid = rentIsPaid;
                    }
                } else if (existingRentalDetails?.rentIsPaid) {
                    rentalDetailsData.rentIsPaid = existingRentalDetails.rentIsPaid;
                }

                if (data.paid_by) {
                    const paidBy = await manager.findOne(Options, { where: { id: data.paid_by } });
                    if (paidBy) {
                        rentalDetailsData.paidBy = paidBy;
                    }
                } else if (existingRentalDetails?.paidBy) {
                    rentalDetailsData.paidBy = existingRentalDetails.paidBy;
                }

                if (existingRentalDetails) {
                    // Update the existing record with properly loaded entities
                    Object.assign(existingRentalDetails, rentalDetailsData);
                    await manager.save(existingRentalDetails);
                } else {
                    // Create a new record with only mapped properties
                    const newRentalDetails = manager.create(ListingRentalDetails, {
                        ...rentalDetailsData,
                        listing: property
                    });
                    await manager.save(newRentalDetails);
                }
            }

            // Buy Property Update
            if (isAnyBuyPropertyDefined(data)) {
                const existingBuyDetails = await manager.findOne(ListingBuyDetails, {
                    where: { listing: { id: property.id } }
                });

                // Prepare buy details data with proper entity relations
                const buyDetailsData: any = {
                    at_financing_institute_names: data.at_financing_institute_names
                };

                // Load entity relations properly
                if (data.financingAvailableId) {
                    const financingAvailable = await manager.findOne(Options, { where: { id: data.financingAvailableId } });
                    if (financingAvailable) {
                        buyDetailsData.financingAvailable = financingAvailable;
                    }
                } else if (existingBuyDetails?.financingAvailable) {
                    buyDetailsData.financingAvailable = existingBuyDetails.financingAvailable;
                }

                if (existingBuyDetails) {
                    // Update the existing record with properly loaded entities
                    Object.assign(existingBuyDetails, buyDetailsData);
                    await manager.save(existingBuyDetails);
                } else {
                    // Create a new record
                    const newBuyDetails = manager.create(ListingBuyDetails, {
                        ...buyDetailsData,
                        listing: property
                    });
                    await manager.save(newBuyDetails);
                }
            }

            // Building Details Update
            if (isAnyBuildingDetailsPropertyDefined(data)) {
                const existingBuildingDetails = await manager.findOne(ListingBuildingDetails, {
                    where: { listing: { id: property.id } }
                });

                // Directly map only the relevant building details properties
                const buildingDetailsData = {
                    at_completion_year: data.at_completion_year,
                    at_flooring: data.at_flooring,
                    at_elevators_in_building: data.at_elevators_in_building,
                    at_total_floors: data.at_total_floors,
                    at_view: data.at_view,
                    at_floor: data.at_floor,
                    at_parking_spaces: data.at_parking_spaces
                };

                if (existingBuildingDetails) {
                    // Update the existing record with only mapped properties
                    await manager.update(ListingBuildingDetails,
                        { id: existingBuildingDetails.id },
                        buildingDetailsData
                    );
                } else {
                    // Create a new record with only mapped properties
                    const newBuildingDetails = manager.create(ListingBuildingDetails, {
                        ...buildingDetailsData,
                        listing: property
                    });
                    await manager.save(newBuildingDetails);
                }
            }

            // Features Details Update
            if (isAnyFeaturesDetailsPropertyDefined(data) || (data.amenities && Array.isArray(data.amenities))) {
                const existingFeaturesDetails = await manager.findOne(ListingFeatures, {
                    where: { listing: { id: property.id } }
                });

                // Prepare features update data with proper entity relations
                const featureUpdateData: any = {
                    at_other_main_features: data.at_other_main_features,
                    pet_policy: data.pet_policy,
                    at_other_rooms: data.at_other_rooms,
                    at_land_area: data.at_land_area,
                    at_property_business_center: data.at_property_business_center
                };

                // Load entity relations properly
                if (data.bedrooms) {
                    const bedrooms = await manager.findOne(Options, { where: { id: data.bedrooms } });
                    if (bedrooms) {
                        featureUpdateData.bedrooms = bedrooms;
                    }
                } else if (existingFeaturesDetails?.bedrooms) {
                    featureUpdateData.bedrooms = existingFeaturesDetails.bedrooms;
                }

                if (data.bathrooms) {
                    const bathrooms = await manager.findOne(Options, { where: { id: data.bathrooms } });
                    if (bathrooms) {
                        featureUpdateData.bathrooms = bathrooms;
                    }
                } else if (existingFeaturesDetails?.bathrooms) {
                    featureUpdateData.bathrooms = existingFeaturesDetails.bathrooms;
                }

                if (data.furnishing) {
                    const furnishing = await manager.findOne(Options, { where: { id: data.furnishing } });
                    if (furnishing) {
                        featureUpdateData.furnishing = furnishing;
                    }
                } else if (existingFeaturesDetails?.furnishing) {
                    featureUpdateData.furnishing = existingFeaturesDetails.furnishing;
                }

                // Update amenities if provided
                if (data.amenities && Array.isArray(data.amenities)) {
                    featureUpdateData.amenities = data.amenities;
                } else if (existingFeaturesDetails?.amenities) {
                    featureUpdateData.amenities = existingFeaturesDetails.amenities;
                }

                if (existingFeaturesDetails) {
                    // Update the existing record with properly loaded entities
                    Object.assign(existingFeaturesDetails, featureUpdateData);
                    await manager.save(existingFeaturesDetails);
                } else {
                    // Create a new record with all feature data
                    const newFeaturesData = {
                        ...featureUpdateData,
                        listing: property
                    };

                    // Create and save a new features record
                    const newFeaturesDetails = manager.create(ListingFeatures, newFeaturesData);
                    await manager.save(newFeaturesDetails);
                }
            }

            // NearBy details
            if (data.at_nearby_school || data.at_nearby_hospital || data.at_nearby_shopping_mall ||
                data.at_distance_from_airport || data.at_nearby_public_transport || data.at_other_nearby_places) {

                const existingNearByDetails = await manager.findOne(ListingNearByPlaces, {
                    where: { listing: { id: property.id } }
                });

                // Directly map only the relevant nearby details properties
                const nearByDetailsData = {
                    at_nearby_school: data.at_nearby_school,
                    at_nearby_hospital: data.at_nearby_hospital,
                    at_nearby_shopping_mall: data.at_nearby_shopping_mall,
                    at_distance_from_airport: data.at_distance_from_airport,
                    at_nearby_public_transport: data.at_nearby_public_transport,
                    at_other_nearby_places: data.at_other_nearby_places
                };

                if (existingNearByDetails) {
                    // Update the existing record with mapped properties
                    Object.assign(existingNearByDetails, nearByDetailsData);
                    result.property.nearByPlaces = await manager.save(existingNearByDetails);
                } else {
                    // Create a new record with only mapped properties
                    const newNearByDetails = manager.create(ListingNearByPlaces, {
                        ...nearByDetailsData,
                        listing: property
                    });
                    result.property.nearByPlaces = await manager.save(newNearByDetails);
                }
            }
            return result;
        });

        return result;
    }

    async getSimilarProperties(id: number) {
        const property = await this.listingRepository.findOne({ where: { id: id } });
        if (!property) {
            throw new HttpException('Property not found!.', HttpStatus.BAD_REQUEST);
        }

        return await this.listingRepository.find({ where: { id: Not(id), categoryPath: property.categoryPath, status: ListingStatusEnum.ACTIVE }, take: 20 });
    }

    async getPropertyDetailsFromS3(s3Key: string) {
        const property = await this.listingRepository.findOne({ where: { cdn_key: s3Key } });
        if (!property) {
            throw new HttpException('Property not found!.', HttpStatus.BAD_REQUEST);
        }
        const s3Data = await this.helperService.getJsonFromS3(`property/details/${s3Key}.json`);
        if (!s3Data) {
            throw new HttpException('Property details not found in S3.', HttpStatus.NOT_FOUND);
        }

        const result = s3Data.live_data;
        if (!result) {
            throw new HttpException('No live data found for this property.', HttpStatus.NOT_FOUND);
        }

        if (Array.isArray(result.media)) {
            result.media = result.media.map((key) => `${process.env.S3_BASE_URL}${key}`);
        }

        if (Array.isArray(result.documents)) {
            result.documents = result.documents.map(item => ({
                type: item.type,
                url: `${process.env.S3_BASE_URL}${item.key}`,
                file_name: item.file_name
            }));
        }
        return { data: result };
    }

    async getFeaturedProperty(request: Request) {
        const {
            purpose,
            categories,
            sub_categories
        } = request.query;

        // 1. Build category path slug with proper type checking
        const categoryRepo = this.dataSource.getRepository(CategoryPath);
        const idsToFetch = [];

        // Properly validate numeric IDs to prevent NaN values
        if (purpose && !isNaN(Number(purpose))) {
            // @ts-ignore
            idsToFetch.push(Number(purpose));
        }

        if (categories && !isNaN(Number(categories))) {
            // @ts-ignore
            idsToFetch.push(Number(categories));
        }

        if (sub_categories && !isNaN(Number(sub_categories))) {
            // @ts-ignore
            idsToFetch.push(Number(sub_categories));
        }

        // Early return if no valid category IDs
        if (idsToFetch.length === 0) {
            return { result: [] };
        }

        // Fetch all categories in one query
        const categoriesData = await categoryRepo.find({
            where: { id: In(idsToFetch) }
        });

        // Map for O(1) lookups - ensure both key and value are defined
        const categoryMap = new Map();
        for (const category of categoriesData) {
            if (category && category.id && category.path) {
                categoryMap.set(category.id, category.path);
            }
        }

        // Build slugs only from valid entries
        const slugs: string[] = [];
        if (purpose && !isNaN(Number(purpose)) && categoryMap.has(Number(purpose))) {
            slugs.push(categoryMap.get(Number(purpose)));
        }

        if (categories && !isNaN(Number(categories)) && categoryMap.has(Number(categories))) {
            slugs.push(categoryMap.get(Number(categories)));
        }

        if (sub_categories && !isNaN(Number(sub_categories)) && categoryMap.has(Number(sub_categories))) {
            slugs.push(categoryMap.get(Number(sub_categories)));
        }

        const categoryPathSlug = slugs.join('.');

        // Early return if no valid category path was built
        if (!categoryPathSlug) {
            return { result: [] };
        }

        // 2. Get all matching category paths in one query
        const categoryPaths = await categoryRepo
            .createQueryBuilder('categoryPath')
            .select('categoryPath.id')
            .where('categoryPath.path <@ :path', { path: categoryPathSlug })
            .getMany();

        if (!categoryPaths.length) {
            return { result: [] };
        }

        const categoryIds = categoryPaths.map(c => c.id);

        // 3. Get featured properties with optimized query
        try {
            const featuredQuery = this.dataSource
                .getRepository(ListingMaterialized)
                .createQueryBuilder('listing')
                .where('listing.category_path_id IN (:...categoryIds)', { categoryIds })
                .andWhere('listing.is_featured = :featured', { featured: true })
                .andWhere('listing.status = :status', { status: ListingStatusEnum.ACTIVE })
                .orderBy('listing.created_at', 'DESC')
                .take(6);

            const featuredListings = await featuredQuery.getMany();

            // 4. If no featured properties found, get random listings
            if (featuredListings.length === 0) {
                return { result: await this.getRandomListings(categoryIds) };
            }

            return { result: featuredListings };
        } catch (error) {
            console.error('Error fetching featured properties:', error);
            return { result: [], error: 'Failed to fetch featured properties' };
        }
    }

    private async getRandomListings(categoryIds: number[]) {
        try {
            return await this.dataSource
                .getRepository(ListingMaterialized)
                .createQueryBuilder('listing')
                .where('listing.category_path_id IN (:...categoryIds)', { categoryIds })
                .andWhere('listing.status = :status', { status: ListingStatusEnum.ACTIVE })
                .orderBy('listing.created_at', 'DESC')
                .orderBy('RANDOM()')
                .take(6)
                .getMany();

        } catch (error) {
            console.error('Error fetching random listings:', error);
            return [];
        }
    }

    private buildNestedCategoryTree(flatList: any[]): any[] {
        const pathMap: Record<string, any> = {};
        const tree: any[] = [];

        flatList.forEach(item => {
            item.sub_categories = [];
            pathMap[item.path] = item;
        });

        flatList.forEach(item => {
            const pathParts = item.path.split('.');
            pathParts.pop(); // remove current
            const parentPath = pathParts.join('.');

            if (parentPath && pathMap[parentPath]) {
                pathMap[parentPath].sub_categories.push(item);
            } else {
                tree.push(item);
            }
        });

        return tree;
    }

    async addLeads(data) {
        return this.listingLeadsRepository.save({
            userReference: data?.userId,
            listing: data?.product_id,
            name: data?.name,
            email: data?.email,
            phone_number: data?.phone_number,
            message: data?.message,
            details: data?.details,
            type: data?.type
        });
    }

    async deleteProperty(id: number, userId: string) {
        return await this.dataSource.transaction(async (manager) => {
            const listing = await manager.findOne(Listing, { where: { id: id, userId: userId, status: ListingStatusEnum.ACTIVE } });
            if (!listing) {
                throw new NotFoundException('Product not found.');
            }
            await manager.delete(Listing, { id, userId });
            await this.helperService.deleteUrlFromS3(listing.cdn_key);
            await this.listingMicroservicesService.deleteProductMirror(listing.product_mirror_id);
            return { data: 'Product deleted successfully.' };
        });
    }

    async saveSearch(data) {
        const savedSearch = await this.listingMicroservicesService.createUserSearch(
            data?.title,
            data?.userId,
            process.env.COUNTRY_CODE || 'ae',
            process.env.MODULE || 'properties',
            data?.path,
            data?.notify_email,
            JSON.stringify(data?.filters)
        );

        return {
            data: {
                module: savedSearch?.module || '',
                path: savedSearch?.path || '',
                countryCode: savedSearch?.countryCode || '',
                title: data?.title || 'Untitled',
                notify_email: data?.notify_email,
                id: savedSearch?.id || '',
                search_id: savedSearch?.search_id || '',
                created_at: savedSearch?.createdAt,
                categories: savedSearch?.path.split('/').map((segment: string) =>
                    segment.charAt(0).toUpperCase() + segment.slice(1)
                ).join(' | '),
                filters: JSON.stringify(data?.filters)
            }
        };
    }

    async deActivateListings(ids: number[], userId: string, status: 'active' | 'inactive') {
        const minCoins = Number(process.env.MIN_COINS) || 10;
        const expiryDays = Number(process.env.LISTING_EXPIRY_DAYS) || 30;
        const countryCode = process.env.COUNTRY_CODE || 'ae';
        const module = process.env.MODULE || 'properties';
        const now = new Date();

        await this.dataSource.transaction(async (manager) => {
            // Fetch all listings for this user with their dateDetails
            const listings = await manager.find(Listing, {
                where: { id: In(ids), userId },
                relations: ['dateDetails']
            });

            if (listings.length === 0) {
                throw new HttpException('No listings found for the provided IDs.', HttpStatus.NOT_FOUND);
            }

            // Separate expired listings
            const expiredListings = listings.filter(l => l.dateDetails?.expires_at && l.dateDetails?.expires_at < now);

            let processedExpiredListings: any = []; // Track which expired listings were actually processed

            // --- Handle activation for expired listings (coins required) ---
            if (status === ListingStatusEnum.ACTIVE && expiredListings.length > 0) {
                const totalCost = expiredListings.length * minCoins;

                // // Check user balance once for all expired listings
                const userBalance = await this.coinsCheckService.getUserBalance(userId);
                if (!userBalance || userBalance.remaining_coins < totalCost) {
                    throw new HttpException(`Not enough coins. You need ${totalCost} coins to renew ${expiredListings.length} listings.`, HttpStatus.PAYMENT_REQUIRED);
                }

                // Deduct coins
                await this.coinsCheckService.detectionCoins(userId, totalCost);

                // Reset expiry and activate
                for (const listing of expiredListings) {
                    const previousStatus = listing.status;

                    processedExpiredListings.push(listing);

                    // Create new expiry date
                    const newExpiryDate = new Date();
                    newExpiryDate.setDate(newExpiryDate.getDate() + expiryDays);

                    // Update the dateDetails entity
                    listing.dateDetails.expires_at = newExpiryDate;
                    await manager.save(ListingDatesDetails, listing.dateDetails);

                    // Update listing status
                    listing.status = ListingStatusEnum.ACTIVE;
                    await manager.save(Listing, listing);

                    // Notify microservice
                    await this.listingMicroservicesService.deactivateListing(
                        countryCode,
                        userId,
                        listing.product_mirror_id,
                        listing.status,
                        previousStatus,
                        module
                    );
                }
            }

            // --- Handle non-expired listings (free reactivation) ---
            for (const listing of listings) {
                const previousStatus = listing.status;

                // Skip already handled expired listings
                if (processedExpiredListings.includes(listing)) continue;

                if (status === ListingStatusEnum.ACTIVE) {
                    listing.status = ListingStatusEnum.ACTIVE;
                }

                if (status === ListingStatusEnum.INACTIVE) {
                    listing.status = ListingStatusEnum.INACTIVE;
                }

                // Fallback: expired status if date passed
                if (listing.dateDetails?.expires_at && listing.dateDetails?.expires_at < now) {
                    listing.status = ListingStatusEnum.EXPIRED;
                }

                await manager.save(Listing, listing);

                // // Notify microservice
                await this.listingMicroservicesService.deactivateListing(
                    countryCode,
                    userId,
                    listing.product_mirror_id,
                    listing.status,
                    previousStatus,
                    module
                );
            }
        });

        return { message: 'Listings status updated successfully.' };
    }

    async addToFavourite(userId: string, productMirrorId: string) {
        const module = process.env.MODULE || 'properties';

        // 1. Fetch listing with required relations
        const listing = await this.listingRepository.findOne({
            where: { product_mirror_id: productMirrorId, status: ListingStatusEnum.ACTIVE },
        });

        if (!listing) {
            throw new HttpException('Listing not found', HttpStatus.NOT_FOUND);
        }
        // 4. Call microservice with serialized data
        const result = await this.listingMicroservicesService.addToFavourite(
            userId,
            module,
            listing.product_mirror_id
        );

        return { status: result.success };

    }

    async deleteFavourite(userId: string, productMirrorId: string) {
        const module = process.env.MODULE || 'properties';
        return this.listingMicroservicesService.deleteFavourite(userId, module, productMirrorId);
    }

    async filterProperties(page: number, limit: number, request: Request) {
        try {
            const filters = this.extractFilters(request.query);

            const elasticsearchQuery = await this.buildElasticsearchQuery(filters);

            const searchResponse = await this.elasticsearchService.search({
                index: 'properties',
                body: {
                    query: elasticsearchQuery,
                    sort: this.buildSortQuery(filters.sort_by)[0],
                    from: (page - 1) * limit,
                    size: limit
                }
            });

            const result = searchResponse.hits.hits.map(hit => {
                const source: any = hit._source;

                // ✅ filtering happens on source (root), not details
                const details = source.details ?? {};

                // Rename categoryObject → category
                if (details.categoryObject) {
                    details.category = details.categoryObject;
                    delete details.categoryObject;
                }

                // Parse JSON strings inside details
                ['category', 'owner', 'address'].forEach(field => {
                    if (details[field] && typeof details[field] === 'string') {
                        try {
                            details[field] = JSON.parse(details[field]);
                        } catch (e) {
                            console.warn(`Failed to parse details.${field}:`, details[field]);
                        }
                    }
                });

                // Remove unwanted keys
                ['keywords', 'purpose', 'sub_category', 'property_status'].forEach(
                    key => delete details[key]
                );

                return details; // ✅ only return details in final response
            });

            const total: number = typeof searchResponse.hits?.total === 'number'
                ? searchResponse.hits.total
                : searchResponse.hits?.total?.value || 0;

            return { result, total };

        } catch (error) {
            console.error('Error filtering properties:', error);
            throw new HttpException('Failed to filter properties', 500);
        }
    }

    private extractFilters(query: any) {
        return {
            purpose: query.purpose,
            property_status: query.property_status,
            category: query.category,
            sub_category: query.sub_category,
            completion_status: query.completion_status,
            ownership_status: query.ownership_status,
            bedrooms: query.bedrooms,
            bathrooms: query.bathrooms,
            furnishing: query.furnishing,
            rent_is_paid: query.rent_is_paid,
            rent_frequency: query.rent_frequency,
            paid_by: query.paid_by,
            sale_type: query.sale_type,
            handover: query.handover,
            pre_handover_payment: query.pre_handover_payment,
            min_price: query.min_price,
            max_price: query.max_price,
            min_area: query.min_area,
            max_area: query.max_area,
            cleaning_and_maintenance: query.cleaning_and_maintenance,
            technology: query.technology,
            business_and_security: query.business_and_security,
            laundry_and_kitchen: query.laundry_and_kitchen,
            health_and_fitness: query.health_and_fitness,
            recreation_and_family: query.recreation_and_family,
            sort_by: query.sort_by,
            keywords: query.keywords
        };
    }

    private async buildElasticsearchQuery(filters: any) {
        const mustClauses: any = [];

        // Always filter by active status
        mustClauses.push({
            term: { status: ListingStatusEnum.ACTIVE },
        });

        // Category Filters
        this.addCategoriesFilters(mustClauses, filters);

        // Main filters
        this.addMainFilters(mustClauses, filters);

        // Range filters
        this.addRangeFilters(mustClauses, filters);

        // Feature filters
        this.addFeatureFilters(mustClauses, filters);

        // Rental filters
        this.addRentalFilters(mustClauses, filters);

        // Off-plan filters
        this.addOffPlanFilters(mustClauses, filters);

        // Amenity filters
        this.addAmenityFilters(mustClauses, filters);

        // Keywords filters
        this.addKeywordsFilters(mustClauses, filters);

        return {
            bool: {
                must: mustClauses
            }
        };
    }

    private addCategoriesFilters(mustClauses: any[], filters: any) {
        const { purpose, property_status, category, sub_category } = filters;

        if (purpose) {
            mustClauses.push({
                term: { purpose: purpose }
            });
        }

        if (property_status) {
            mustClauses.push({
                term: { property_status: property_status }
            });
        }

        if (category) {
            mustClauses.push({
                term: { category: category }
            });
        }

        if (sub_category) {
            mustClauses.push({
                term: { sub_category: sub_category }
            });
        }
    }

    private addMainFilters(mustClauses: any[], filters: any) {
        const { completion_status, ownership_status } = filters;

        if (completion_status) {
            const completionStatusIds = this.parseCommaSeparatedIds(completion_status);
            if (completionStatusIds.length > 0) {
                mustClauses.push({
                    terms: { completion_status: completionStatusIds }
                });
            }
        }

        if (ownership_status) {
            const ownershipStatusIds = this.parseCommaSeparatedIds(ownership_status);
            if (ownershipStatusIds.length > 0) {
                mustClauses.push({
                    terms: { ownership_status: ownershipStatusIds }
                });
            }
        }
    }

    private addRangeFilters(mustClauses: any[], filters: any) {
        const { min_price, max_price, min_area, max_area } = filters;

        if (min_price || max_price) {
            const priceRange: any = {};
            if (min_price) priceRange.gte = Number(min_price);
            if (max_price) priceRange.lte = Number(max_price);

            mustClauses.push({
                range: { price: priceRange }
            });
        }

        if (min_area || max_area) {
            const areaRange: any = {};
            if (min_area) areaRange.gte = Number(min_area);
            if (max_area) areaRange.lte = Number(max_area);

            mustClauses.push({
                range: { area: areaRange }
            });
        }
    }

    private addFeatureFilters(mustClauses: any[], filters: any) {
        const { bedrooms, bathrooms, furnishing } = filters;

        if (bedrooms) {
            const bedroomIds = this.parseCommaSeparatedIds(bedrooms);
            if (bedroomIds.length > 0) {
                mustClauses.push({
                    terms: { bedrooms: bedroomIds }
                });
            }
        }

        if (bathrooms) {
            const bathroomIds = this.parseCommaSeparatedIds(bathrooms);
            if (bathroomIds.length > 0) {
                mustClauses.push({
                    terms: { bathrooms: bathroomIds }
                });
            }
        }

        if (furnishing) {
            mustClauses.push({
                term: { furnishing: furnishing }
            });
        }
    }

    private addRentalFilters(mustClauses: any[], filters: any) {
        const { rent_is_paid, rent_frequency, paid_by } = filters;

        if (rent_is_paid) {
            const rentIsPaidIds = this.parseCommaSeparatedIds(rent_is_paid);
            if (rentIsPaidIds.length > 0) {
                mustClauses.push({
                    terms: { rent_is_paid: rentIsPaidIds }
                });
            }
        }

        if (rent_frequency) {
            const rentFrequencyIds = this.parseCommaSeparatedIds(rent_frequency);
            if (rentFrequencyIds.length > 0) {
                mustClauses.push({
                    terms: { rent_frequency: rentFrequencyIds }
                });
            }
        }

        if (paid_by) {
            const paidByIds = this.parseCommaSeparatedIds(paid_by);
            if (paidByIds.length > 0) {
                mustClauses.push({
                    terms: { paid_by: paidByIds }
                });
            }
        }
    }

    private addOffPlanFilters(mustClauses: any[], filters: any) {
        const { sale_type, handover, pre_handover_payment } = filters;

        if (sale_type) {
            mustClauses.push({
                term: { sale_type: sale_type }
            });
        }

        if (handover) {
            const handoverIds = this.parseCommaSeparatedIds(handover);
            if (handoverIds.length > 0) {
                mustClauses.push({
                    terms: { handover: handoverIds }
                });
            }
        }

        if (pre_handover_payment) {
            const preHandoverPaymentIds = this.parseCommaSeparatedIds(pre_handover_payment);
            if (preHandoverPaymentIds.length > 0) {
                mustClauses.push({
                    terms: { pre_handover_payment: preHandoverPaymentIds }
                });
            }
        }
    }

    private addAmenityFilters(mustClauses: any[], filters: any) {
        const {
            cleaning_and_maintenance,
            technology,
            business_and_security,
            laundry_and_kitchen,
            health_and_fitness,
            recreation_and_family
        } = filters;

        const cleaningIds = this.parseArrayParam(cleaning_and_maintenance);
        const technologyIds = this.parseArrayParam(technology);
        const businessSecurityIds = this.parseArrayParam(business_and_security);
        const laundryKitchenIds = this.parseArrayParam(laundry_and_kitchen);
        const healthFitnessIds = this.parseArrayParam(health_and_fitness);
        const recreationFamilyIds = this.parseArrayParam(recreation_and_family);

        const allAmenityIds = [
            ...cleaningIds,
            ...technologyIds,
            ...businessSecurityIds,
            ...laundryKitchenIds,
            ...healthFitnessIds,
            ...recreationFamilyIds
        ];

        if (allAmenityIds.length > 0) {
            // Convert to strings for Elasticsearch
            const stringAmenityIds = allAmenityIds.map(id => id.toString());

            // Use terms query for exact matches in amenities array
            mustClauses.push({
                terms: { amenities: stringAmenityIds }
            });
        }
    }

    private addKeywordsFilters(mustClauses: any[], filters: any) {
        const { keywords } = filters;
        if (!keywords) return; // no filter, do nothing

        const keywordArray = this.parseCommaSeparatedIds(keywords)
            .map(k => String(k).toLowerCase())
            .filter(k => k); // remove empty strings

        if (keywordArray.length === 0) {
            mustClauses.push({ term: { keywords: '__non_existent_value__' } });
            return;
        }

        if (keywordArray.length === 1) {
            const keyword = keywordArray[0];
            mustClauses.push({
                bool: {
                    should: [
                        { term: { keywords: keyword } },
                        { wildcard: { keywords: `*${keyword}*` } }
                    ],
                    minimum_should_match: 1
                }
            });
        } else {
            // multiple keywords: match any of them
            mustClauses.push({
                bool: {
                    should: keywordArray.flatMap(k => [
                        { term: { keywords: k } },
                        { wildcard: { keywords: `*${k}*` } }
                    ]),
                    minimum_should_match: 1
                }
            });
        }
    }

    private buildSortQuery(sortBy: string): Array<Record<string, { order: 'asc' | 'desc' }>> {
        switch (sortBy) {
            case 'newest_to_oldest':
                return [{ created_at: { order: 'desc' } }];
            case 'oldest_to_newest':
                return [{ created_at: { order: 'asc' } }];
            case 'price_high_to_low':
                return [{ price: { order: 'desc' } }];
            case 'price_low_to_high':
                return [{ price: { order: 'asc' } }];
            case 'default':
            default:
                return [{ refresh_at: { order: 'desc' } }];
        }
    }

    private parseCommaSeparatedIds(param: string): number[] {
        if (!param) return [];
        return param.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    }

    private parseArrayParam(param: any): number[] {
        if (!param) return [];
        try {
            // If it's already an array, use it
            if (Array.isArray(param)) {
                return param.map(Number).filter(id => !isNaN(id));
            }
            // If it's a JSON string, parse it
            if (typeof param === 'string') {
                const parsed = JSON.parse(param);
                if (Array.isArray(parsed)) {
                    return parsed.map(Number).filter(id => !isNaN(id));
                }
                // If it's a single number as string
                if (!isNaN(Number(param))) {
                    return [Number(param)];
                }
            }
            return [];
        } catch (e) {
            // If parsing fails but param is a number, return as single-item array
            if (!isNaN(Number(param))) {
                return [Number(param)];
            }
            return [];
        }
    }
}
