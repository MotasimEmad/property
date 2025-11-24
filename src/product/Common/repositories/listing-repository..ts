import { DataSource, Repository } from "typeorm";
import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { Listing } from "../entities/listing.entity";
import { CategoryPath } from "../../../sdk/core/entity/category/category-path.entity";
import { Options } from "../../../sdk/core/entity/filters/option.entity";
import { ListingMedia } from "../entities/listing-media.entity";
import {
    isAnyBuildingDetailsPropertyDefined,
    isAnyBuyPropertyDefined, isAnyFeaturesDetailsPropertyDefined, isAnyNearByDetailsPropertyDefined,
    isAnyRentalPropertyDefined
} from "../utils/property-validators.util";
import { ListingRentalDetails } from "../entities/listing-rental-details.entity";
import { ListingBuyDetails } from "../entities/listing-buy-details.entity";
import { ListingBuildingDetails } from "../entities/listing-building-details.entity";
import { ListingFeatures } from "../entities/listing-features.entity";
import { ListingNearByPlaces } from "../entities/listing-near-by-places.entity";
import { Category } from "../../../sdk/core/entity/category/category.entity";
import { listingSpecication } from "../utils/property-response.util";
import { CoinsCheckService } from "../../../microservices/client/coins/coins-check.service";
import { HelperService } from "../services/helper.service";
import { UserReference } from "../entities/user-reference.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { AuthMicroservicesService } from "../../../microservices/client/auth/auth-microservices.service";
import { ListingMicroService } from "../../../microservices/client/listing/listing-microservices.service";
import { createOrUpdateElasticsearchRecord } from "../utils/elastic-search.util";
import { ListingStatusEnum } from "../enums/listing.status.enum";
import { ElasticsearchService } from "@nestjs/elasticsearch";
import { KeywordService } from "../../../search/services/keyword.service";
import { SynonymService } from "../../../search/services/synonym.service";
import { CategoryPathMaterialized } from "src/sdk/core/entity/materialized-view/category-path-mv.entity";

@Injectable()
export class ListingRepository {
    constructor(
        private dataSource: DataSource,
        @InjectRepository(UserReference) private userReferenceRepository: Repository<UserReference>,
        @InjectRepository(Options) private optionsRepository: Repository<Options>,
        @InjectRepository(CategoryPathMaterialized) private categoryPathMvModel: Repository<CategoryPathMaterialized>,
        private readonly authMicroservicesService: AuthMicroservicesService,
        private readonly listingMicroservicesService: ListingMicroService,
        private readonly helperService: HelperService,
        private readonly elasticsearchService: ElasticsearchService,
        private readonly keywordService: KeywordService,
        private readonly synonymService: SynonymService,
    ) { }

    async createProperty(data: any, type: string): Promise<any> {
        let responseData;
        const result = await this.dataSource.manager.transaction(async (manager) => {
            const selectiveTitle = data.at_title
                ? data.at_title.substring(0, 40).toLowerCase().replace(/\s+/g, '-')
                : '';
            const s3Key = await this.helperService.generateS3Key(selectiveTitle);

            const documents = Array.isArray(data.at_documents)
                ? data.at_documents.map((doc: any) => ({
                    type: doc.type,
                    key: doc.data?.key || doc.key,
                    file_name: doc.data?.file_name || doc.file_name
                }))
                : [];

            const getSelectedCategory = await this.categoryPathMvModel.findOne({ where: { category_path_id: data.category_path_id, is_last: true } });
            if (!getSelectedCategory) {
                throw new HttpException('Selected Category not found or Category don\'t have form..!', HttpStatus.BAD_REQUEST);
            }

            // Save the main property inside a transaction
            const property = await manager.save(Listing, {
                ...data,
                is_b2c: type === 'B2C',
                userId: data.user.userId,
                currency: "AED",
                cdn_key: s3Key,
                status: "inactive",
                ...(getSelectedCategory?.selected_category || {}), 
                at_unit_number: 1,
                address: "Dubai",
                additional_address: "Dubai",
                address_id: 430,
                location_id: 174692,
                at_documents: documents,
                categoryPath: await manager.findOne(CategoryPath, { where: { id: data.category_path_id } }),
                propertyType: data.property_type ? await manager.findOne(Options, { where: { id: data.property_type } }) : null,
                occupancyStatus: data.occupancy_status ? await manager.findOne(Options, { where: { id: data.occupancy_status } }) : null
            });

            const result = { property };

            for (const [index, media] of data.at_media.entries()) {
                const { key } = media;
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

            // Save additional details conditionally inside the transaction
            if (isAnyRentalPropertyDefined(data)) {
                result.property.rentalDetails = await manager.save(ListingRentalDetails, {
                    ...data,
                    listing_id: property.id,
                    rentFrequency: data.rent_frequency ? await manager.findOne(Options, { where: { id: data.rent_frequency } }) : null,
                    rentIsPaid: data.rent_is_paid ? await manager.findOne(Options, { where: { id: data.rent_is_paid } }) : null,
                    paidBy: data.paid_by ? await manager.findOne(Options, { where: { id: data.paid_by } }) : null
                });
            }

            if (isAnyBuyPropertyDefined(data)) {
                result.property.buyDetails = await manager.save(ListingBuyDetails, {
                    ...data,
                    listing_id: property.id,
                    financingAvailable: data.financingAvailableId ? await manager.findOne(Options, { where: { id: data.financingAvailableId } }) : null
                });
            }

            if (isAnyBuildingDetailsPropertyDefined(data)) {
                result.property.buildingDetails = await manager.save(ListingBuildingDetails, {
                    ...data,
                    listing_id: property.id,
                });
            }

            // First, prepare a base object for ListingFeatures
            const featuresDetails = {
                ...data,
                listing_id: property.id,
            };

            if (data.amenities && Array.isArray(data.amenities)) {
                featuresDetails.amenities = data.amenities;
            }

            if (data.bedrooms) {
                featuresDetails.bedrooms = await manager.findOne(Options, { where: { id: data.bedrooms } });
            }

            if (data.bathrooms) {
                featuresDetails.bathrooms = await manager.findOne(Options, { where: { id: data.bathrooms } });
            }

            if (data.furnishing) {
                featuresDetails.furnishing = await manager.findOne(Options, { where: { id: data.furnishing } });
            }

            if ((data.amenities && Array.isArray(data.amenities)) || isAnyFeaturesDetailsPropertyDefined(data)) {
                result.property.featuresDetails = await manager.save(ListingFeatures, featuresDetails);
            }

            if (isAnyNearByDetailsPropertyDefined(data) && Array.isArray(data.near_by)) {
                for (const nearByDetail of data.near_by) {
                    await manager.save(ListingNearByPlaces, {
                        ...nearByDetail,
                        listing: property
                    });
                }
            }

            // NearBy details
            if (data.at_nearby_school || data.at_nearby_hospital || data.at_nearby_shopping_mall ||
                data.at_distance_from_airport || data.at_nearby_public_transport || data.at_other_nearby_places) {

                result.property.nearByPlaces = await manager.save(ListingNearByPlaces, {
                    listing: property,
                    at_nearby_school: data.at_nearby_school,
                    at_nearby_hospital: data.at_nearby_hospital,
                    at_nearby_shopping_mall: data.at_nearby_shopping_mall,
                    at_distance_from_airport: data.at_distance_from_airport,
                    at_nearby_public_transport: data.at_nearby_public_transport,
                    at_other_nearby_places: data.at_other_nearby_places
                });
            }

            let rent_frequency;
            if (data.rent_frequency != null) {
                const rent_frequency_option = await manager.findOne(Options, { where: { id: data.rent_frequency } });
                rent_frequency = rent_frequency_option?.value || "";
            }

            const categoryObject = await manager.findOne(CategoryPath, { where: { id: data.category_path_id } });

            let categoryLabelValue;
            if (categoryObject != null) {
                const category = await manager.findOne(Category, { where: { id: categoryObject?.category_id } });
                categoryLabelValue = category?.label;
            }

            const category_path = categoryObject?.path.replace(/\./g, '/');
            const purpose = category_path?.split('/')[0];

            let optionValue = '';
            if (data.rentalDetails?.rentFrequency?.id) {
                const frequency = await this.dataSource.getRepository(Options).findOne({
                    where: { id: data.rentalDetails.rentFrequency.id }
                });
                optionValue = frequency?.value || '';
            }

            const formattedPrice = data.price?.toLocaleString('en-US');
            const price = `AED ${formattedPrice} ${optionValue}`.trim();
            const address = data.address || data.additional_address || '';
            const specifications = await listingSpecication(data, this.dataSource.getRepository(Options));

            const user = await this.createUserReference(data.user.userId, data.user.profile_picture);

            const ownerInfo = {
                id: user.userId,
                first_name: user.firstName,
                last_name: user.lastName,
                email: user.email,
                profile_picture: user.profile_picture
            };

            const imagesToProcess = {
                user_id: data.user.userId,
                is_b2b: data.user ? data.user.type === 'B2B' : false,
                images: data.at_media.map(media => {
                    const extMatch = media.key.match(/\.[^/.]+$/);
                    const ext = extMatch ? extMatch[0] : '';
                    const baseUrl = ext ? media.key.slice(0, -ext.length) : media.key;
                    return {
                        original_img: media.key,
                        processed_img: `${baseUrl}-wm${ext}`,
                        thumbnail_img: `${baseUrl}-thumb${ext}`
                    };
                })
            };

            const productMirrorDetails = {
                product_id: property.id,
                user_id: data.user.userId,
                cdn_key: property.cdn_key,
                snap_data: JSON.stringify({
                    title: data?.at_title,
                    price: price,
                    reference_number: data?.at_reference_number,
                    urls: Array.isArray(data.at_media) ? data.at_media.map(m => m.key).filter(Boolean) : [],
                    purpose: purpose,
                    category_id: categoryObject?.id,
                    category_label: categoryLabelValue,
                    category_path: category_path,
                    product_path: `properties/${category_path}/details/${property?.cdn_key}`,
                    address: address,
                    specifications: specifications,
                    owner: ownerInfo,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }),
                status: property.status,
                image_processing: JSON.stringify(imagesToProcess)
            }

            const productMirror = await this.createProductMirror(productMirrorDetails);

            // Fetch property details within the transaction for S3 upload
            const propertyDetails = await manager.findOne(Listing, {
                where: { id: property.id }
            });

            if (propertyDetails) {
                propertyDetails.product_mirror_id = productMirror.product_mirror_id;
                await manager.save(Listing, propertyDetails);

                responseData = await this.helperService.getPropertyDetails({ listing: propertyDetails, modified: false });

                const updatedObject = {
                    live_data: null,
                    review_data: responseData,
                    raw_data: data,
                };

                await this.helperService.uploadJsonToS3(updatedObject, 'property/details', property.cdn_key);
            }

            result.property.product_mirror_id = productMirror.product_mirror_id;
            result.property.listingMedia = imagesToProcess?.images;
            return result;
        });

        if (type === 'B2B') {
            await createOrUpdateElasticsearchRecord(false, result, ListingStatusEnum.INACTIVE, this.elasticsearchService, 'create', this.keywordService, this.synonymService, this.userReferenceRepository, this.optionsRepository);
        }

        // const minCoins = Number(process.env.MIN_COINS) || 10;
        // await this.coinsCheckService.detectionCoins(data.userId, minCoins);
        return result;
    }

    private async createUserReference(userId: string, profilePicture: string): Promise<UserReference> {
        const checkUser = await this.userReferenceRepository.findOne({ where: { userId } });

        if (checkUser) {
            return checkUser;
        }

        try {
            const userBalance = await this.authMicroservicesService.getUserDetails(userId);

            if (userBalance && userBalance.error === 'N/A') {
                return this.userReferenceRepository.save({
                    userId: userBalance?.userId,
                    firstName: userBalance?.firstName,
                    lastName: userBalance?.lastName,
                    email: userBalance?.email,
                    profile_picture: profilePicture,
                    type: userBalance?.type
                });
            } else {
                throw new HttpException(
                    `User details not available for userId: ${userId}, error: ${userBalance?.error}`,
                    HttpStatus.BAD_REQUEST
                );
            }

        } catch (error) {
            console.error(`Failed to fetch user: ${error.message}`);
            // Re-throw HttpExceptions as-is
            if (error instanceof HttpException) {
                throw error;
            }
            // Wrap other errors in HttpException
            throw new HttpException(
                `Failed to fetch user details: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    private async createProductMirror(data) {
        try {
            return await this.listingMicroservicesService.createProductMirror(data.product_id, data.user_id, data.cdn_key, 'properties', 'ae', data.snap_data, data.status, data.image_processing);
        } catch (error) {
            throw new Error(`Failed to create product mirror: ${error.message}`);
        }
    }
}
