import { BadRequestException, HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ReferenceNumberRepository } from "../repositories/reference_number.repository";
import { ListingRepository } from "../repositories/listing-repository.";
import { CoinsCheckService } from "../../../microservices/client/coins/coins-check.service";
import { UpdateListingDto } from "../dto/update-listing.dto";
import { ListingStatusEnum } from "../enums/listing.status.enum";
import { InjectRepository } from "@nestjs/typeorm";
import { Listing } from "../entities/listing.entity";
import { DataSource, Repository } from "typeorm";
import { ListingMicroService } from "../../../microservices/client/listing/listing-microservices.service";
import { listingSpecication } from "../utils/property-response.util";
import { Options } from "../../../sdk/core/entity/filters/option.entity";
import { HelperService } from "./helper.service";
import { UserReference } from "../entities/user-reference.entity";
import { ElasticsearchService } from "@nestjs/elasticsearch";
import { SpamDetectionService } from './spam-detection.service';

@Injectable()
export class ListingService {
  constructor(
    private readonly referenceNumberRepository: ReferenceNumberRepository,
    private readonly listingRepository: ListingRepository,
    private readonly coinsCheckService: CoinsCheckService,
    private readonly listingMicroservicesService: ListingMicroService,
    private readonly dataSource: DataSource,
    private readonly helperService: HelperService,
    private readonly spamService: SpamDetectionService,
    @InjectRepository(UserReference) private readonly userReferenceRepository: Repository<UserReference>,
    @InjectRepository(Listing) private listingRepositoryDB: Repository<Listing>,

  ) { }

  async createProperty(createListingDto: any, user: any, type: string) {
    try {
      const enrichedData = {
        ...createListingDto,
        user: {
          userId: user.userId,
          profile_picture: user.profilePicture,
        },
      };

      if (enrichedData.at_reference_number) {
        const existingProperty = await this.referenceNumberRepository.findByReferenceNumber(enrichedData.at_reference_number);

        if (existingProperty) {
          throw new BadRequestException({
            error: {
              at_reference_number: 'Reference number already exists. Please use a different reference number.'
            }
          });
        }
      }

      // const userBalance = await this.coinsCheckService.getUserBalance(user.userId);
      //
      // const minCoins = Number(process.env.MIN_COINS) || 10;
      // if (!userBalance || userBalance.remaining_coins < minCoins) {
      //   throw new BadRequestException('There are not enough coins, please charge some coins.');
      // }

      await this.listingRepository.createProperty(enrichedData, type);
      return {
        success: true,
        message: 'Property created successfully.'
      };
    } catch (error) {
      // Re-throw BadRequestException (from validation pipes, spam check, etc.)
      if (error instanceof BadRequestException) {
        throw error;
      }

      // Re-throw other HttpExceptions
      if (error instanceof HttpException) {
        throw error;
      }

      // Log and wrap other errors
      Logger.error('Error in createProperty:', error.stack);
      throw new HttpException(
        'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async updateProperty(id: number, updateListingDto: UpdateListingDto, user: any) {
    try {
      const enrichedData = {
        ...updateListingDto,
        user: {
          userId: user.userId,
          profile_picture: user.profilePicture,
        }
      };

      // Check if at_reference_number is unique
      if (enrichedData.at_reference_number) {
        const existingProperty = await this.referenceNumberRepository.findByReferenceNumber(enrichedData.at_reference_number);
        if (existingProperty && existingProperty.id !== id) {
          throw new HttpException('Reference number already exists.', HttpStatus.BAD_REQUEST);
        }
      }

      const currentProperty = await this.listingRepositoryDB.findOne({ where: { id } });
      if (!currentProperty) {
        throw new HttpException('Property not found', HttpStatus.NOT_FOUND);
      }

      const productMirrorStatus = await this.listingMicroservicesService.getProductStatus(id);

      // ACTIVE property that needs special handling
      if (currentProperty.status === ListingStatusEnum.ACTIVE && (productMirrorStatus.status === ListingStatusEnum.UNDER_REVIEW ||
        productMirrorStatus.status === ListingStatusEnum.ACTION_REQUIRED || productMirrorStatus.status === ListingStatusEnum.LIVE)) {
        return this.updateActiveData(currentProperty, enrichedData, ListingStatusEnum.ACTIVE);
      }

      // INACTIVE property that cannot be updated (already processed/live)
      if (currentProperty.status === ListingStatusEnum.INACTIVE && productMirrorStatus.status === ListingStatusEnum.ACTION_REQUIRED) {
        return this.updateActiveData(currentProperty, enrichedData, ListingStatusEnum.INACTIVE);
      }

      throw new HttpException('Unable to update property in current state.', HttpStatus.BAD_REQUEST);

    } catch (error) {
      console.error('Error updating property:', error);
      if (error instanceof HttpException) throw error;
      throw new HttpException('Failed to update property', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async updateActiveData(currentProperty, enrichedData, status: string) {
    // If LIVE, update review_data and raw_data in S3 only
    return await this.dataSource.transaction(async (manager) => {
      const currentCdnKey = currentProperty.cdn_key;
      if (!currentCdnKey) {
        throw new HttpException('CDN Key not found for the property.', HttpStatus.BAD_REQUEST);
      }

      // 1. Fetch current object from S3
      const existingS3Data = await this.helperService.getJsonFromS3(`property/details/${currentCdnKey}.json`);

      if (!existingS3Data) {
        throw new HttpException('S3 data not found.', HttpStatus.INTERNAL_SERVER_ERROR);
      }

      // decide whether to use live_data or review_data
      const baseData =
        status === ListingStatusEnum.ACTIVE
          ? existingS3Data.live_data
          : existingS3Data.review_data;

      if (!baseData) {
        throw new HttpException(`${status} data not found in S3.`, HttpStatus.INTERNAL_SERVER_ERROR);
      }

      // 2. Build updated review data
      const objectId = baseData.object_id || existingS3Data.object_id;
      const liveMedia = baseData.media || [];
      const updatedMedia = enrichedData.at_media?.length ? enrichedData.at_media : liveMedia;
      const cdnKey = objectId;

      const images = updatedMedia.map(media => {
        const extMatch = media.key.match(/\.[^/.]+$/);
        const ext = extMatch ? extMatch[0] : '';
        const baseUrl = ext ? media.key.slice(0, -ext.length) : media.key;
        return {
          original_url: media.key,
          processed_url: `${baseUrl}-wm${ext}`,
          thumbnail_url: `${baseUrl}-thumb${ext}`,
        };
      });

      const dummyListing = {
        listing: {
          ...baseData,              // use base (live or review)
          ...enrichedData,          // apply updates
          object_id: objectId,
          cdn_key: cdnKey,
          listingMedia: images,
          status: enrichedData?.status,
          category_path_id: enrichedData?.category_path_id,
        },
      };

      const reviewData = await this.helperService.getPropertyDetails(dummyListing);

      // 3. Construct updated object for S3
      const updatedObject = {
        ...existingS3Data,
        raw_data: enrichedData,
        review_data: reviewData,
      };

      // 4. Upload back to S3
      await this.helperService.uploadJsonToS3(updatedObject, 'property/details', cdnKey);

      const specifications = await listingSpecication(enrichedData, this.dataSource.getRepository(Options));
      const formattedPrice = updatedObject.review_data?.price?.toLocaleString('en-US');
      const price = `AED ${formattedPrice}`.trim();
      const category_path = updatedObject?.review_data?.category?.path;
      const purpose = category_path?.split('/')[0];
      const address = updatedObject?.review_data?.address?.address || updatedObject?.review_data?.address?.additional_address || '';

      const user = await this.userReferenceRepository.findOne({ where: { userId: updatedObject?.review_data?.user?.userId } });

      let ownerInfo;
      if (user) {
        ownerInfo = {
          id: user.userId,
          first_name: user.firstName,
          last_name: user.lastName,
          email: user.email,
          profile_picture: user.profile_picture
        };
      }

      const imagesToProcess = {
        user_id: user?.userId,
        is_b2b: user ? user.type === 'B2B' : false,
        images: updatedMedia.map(media => {
          const extMatch = media.key.match(/\.[^/.]+$/);
          const ext = extMatch ? extMatch[0] : '';
          const baseUrl = ext ? media.key.slice(0, -ext.length) : media.key;
          return {
            original_url: media.key,
            processed_url: `${baseUrl}-wm${ext}`,
            thumbnail_url: `${baseUrl}-thumb${ext}`
          };
        })
      };

      const productMirrorDetails = {
        product_mirror_id: currentProperty.product_mirror_id,
        user_id: updatedObject.review_data?.owner?.id,
        cdn_key: cdnKey,
        snap_data: JSON.stringify({
          title: updatedObject.review_data?.title,
          price: price,
          reference_number: updatedObject.review_data?.at_reference_number,
          urls: imagesToProcess?.images.map(img => img.thumbnail_img) || [],
          category_id: updatedObject?.review_data?.category?.id,
          category_label: updatedObject?.review_data?.category?.label,
          category_path: category_path,
          product_path: `properties/${category_path}/details/${currentProperty?.cdn_key}`,
          purpose: purpose,
          address: address,
          specifications: specifications,
          owner: ownerInfo,
          updated_at: new Date().toISOString()
        }),
        status: updatedObject.review_data?.status || ListingStatusEnum.INACTIVE,
        image_processing: JSON.stringify(imagesToProcess)
      };

      await this.updateMirroringProduct(productMirrorDetails);

      return { message: 'Property update request submitted for review.' };
    });
  }

  async updateMirroringProduct(data) {
    try {
      return await this.listingMicroservicesService.updateMirroringProduct(
        data.product_mirror_id,
        data.user_id,
        data.cdn_key,
        process.env.MODULE || 'properties',
        process.env.COUNTRY_CODE || 'ae',
        data.snap_data,
        data.status,
        data.image_processing
      );
    } catch (error) {
      throw new Error(`Failed to update product mirror: ${error.message}`);
    }
  }
}