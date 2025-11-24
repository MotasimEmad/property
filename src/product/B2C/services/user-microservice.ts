import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Listing } from "src/product/Common/entities/listing.entity";
import { DataSource, QueryRunner, Repository } from "typeorm";
import { HttpException } from "@nestjs/common";
import { HelperService } from "src/product/Common/services/helper.service";
import { ElasticsearchService } from "@nestjs/elasticsearch";
import { B2CListingRepository } from "../repositories/b2-c-listing-repository.service";
import {createOrUpdateElasticsearchRecord} from "../../Common/utils/elastic-search.util";
import { ListingDatesDetails } from "../../Common/entities/listing-dates-details.entity";
import {KeywordService} from "../../../search/services/keyword.service";
import {SynonymService} from "../../../search/services/synonym.service";
import {UserReference} from "../../Common/entities/user-reference.entity";
import {Options} from "../../../sdk/core/entity/filters/option.entity";

@Injectable()
export class UserMicroservice {
    constructor(
        @InjectRepository(Listing) private listingModel: Repository<Listing>,
        @InjectRepository(ListingDatesDetails) private listingDatesDetailsModel: Repository<ListingDatesDetails>,

        @InjectRepository(UserReference) private userReferenceRepository: Repository<UserReference>,
        @InjectRepository(Options) private optionsRepository: Repository<Options>,

        private readonly helperService: HelperService,
        private readonly elasticsearchService: ElasticsearchService,
        private readonly b2CListingRepository: B2CListingRepository,
        private readonly dataSource: DataSource,
        private readonly keywordService: KeywordService,
        private readonly synonymService: SynonymService
    ) { }

    async approveListing(productMirrorId: string, status: string): Promise<{ message: string; success: boolean }> {
        try {
            if (!productMirrorId?.trim()) {
                throw new HttpException('Product mirror ID is required', 400);
            }
            if (!status?.trim()) {
                throw new HttpException('Status is required', 400);
            }

            // Start database transaction
            const queryRunner = this.dataSource.createQueryRunner();
            await queryRunner.connect();
            await queryRunner.startTransaction();

            try {
                const product = await this.findProductWithRelations(productMirrorId, queryRunner);
                if (!product) {
                    throw new HttpException('Product not found', 404);
                }

                const { product: updatedProductWithRelations, posted_at } =
                    await this.updateProductStatus(product, status, queryRunner);

                // Commit the database transaction
                await queryRunner.commitTransaction();

                let updatedProduct;
                // Update CDN data if CDN key exists (outside transaction)
                if (product.cdn_key) {
                    updatedProduct = await this.updateCdnData(product.cdn_key, status, posted_at);
                }

                // Update Elasticsearch index (outside transaction)
                await createOrUpdateElasticsearchRecord(
                    updatedProduct?.property?.is_b2c,
                    updatedProduct,
                    status,
                    this.elasticsearchService,
                    'approve',
                    this.keywordService,
                    this.synonymService,
                    this.userReferenceRepository,
                    this.optionsRepository);
                return {
                    message: 'Listing approved successfully',
                    success: true
                };

            } catch (transactionError) {
                // Rollback transaction on error
                await queryRunner.rollbackTransaction();
                throw transactionError;
            } finally {
                // Release query runner
                await queryRunner.release();
            }

        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }

            console.error('Error approving listing:', {
                productMirrorId,
                status,
                error: error.message,
                stack: error.stack
            });

            throw new HttpException('Failed to approve listing', 500);
        }
    }

    private async findProductWithRelations(productMirrorId: string, queryRunner?: QueryRunner) {
        const repository = queryRunner ?
            queryRunner.manager.getRepository(Listing) :
            this.listingModel;

        return await repository.findOne({
            where: { product_mirror_id: productMirrorId },
            relations: [
                'listingMedia',
                'buildingDetails',
                'rentalDetails',
                'rentalDetails.rentFrequency',
                'buyDetails',
                'offPlanDetails',
                'dateDetails',
                'nearByPlaces',
                'listingFeatures',
                'listingFeatures.bedrooms',
                'listingFeatures.bathrooms',
                'listingFeatures.furnishing',
                'categoryPath',
                'categoryPath.category',
                'propertyType',
                'occupancyStatus'
            ]
        });
    }

    private async updateProductStatus(product: any, status: string, queryRunner?: QueryRunner) {
        const listingRepository = queryRunner
            ? queryRunner.manager.getRepository(Listing)
            : this.listingModel;

        const timestampRepository = queryRunner
            ? queryRunner.manager.getRepository(ListingDatesDetails)
            : this.listingDatesDetailsModel;

        // ✅ Update listing status
        product.status = status;
        await listingRepository.save(product);

        // ✅ Check if listing_timestamps exists
        let timestamp = await timestampRepository.findOne({
            where: { listing: { id: product.id } },
            relations: ["listing"], // make sure relation is loaded
        });

        if (timestamp) {
            // update existing
            timestamp.posted_at = new Date();
            await timestampRepository.save(timestamp);
        } else {
            // create new record
            timestamp = timestampRepository.create({
                listing: product,
                posted_at: new Date(),
            });
            await timestampRepository.save(timestamp);
        }

        return {
            product: await this.findProductWithRelations(product.product_mirror_id, queryRunner),
            posted_at: timestamp.posted_at
        };
    }

    private async updateCdnData(cdnKey: string, status: string, posted_at: Date) {
        try {
            const cdnData = await this.helperService.getJsonFromS3(`property/details/${cdnKey}.json`);

            if (!cdnData) {
                console.warn(`CDN data not found for key: ${cdnKey}`);
                return;
            }

            const ownerInfo = {
                userId: cdnData.review_data?.owner?.id,
                profile_picture: cdnData.review_data?.owner?.profile_picture
            }

            const updateData = {
                status: status,
                cdn_key: cdnData.review_data?.object_id || cdnKey,
                userId: ownerInfo.userId
            };

            Object.keys(updateData).forEach(key => {
                if (updateData[key] === undefined) {
                    delete updateData[key];
                }
            });

            const updatedProduct = await this.b2CListingRepository.updateApprovedProperty(cdnData.review_data?.id, cdnData.raw_data);

            const finalProduct = {
                ...updatedProduct
            };

            const updatedData = {
                live_data: {
                    ...(() => {
                        const { documents, ...rest } = cdnData.review_data || {};
                        return rest;
                    })(),
                    status,
                    posted_at: posted_at || cdnData.review_data?.posted_at || null
                },
                review_data: null,
                raw_data: null,
            };
            await this.helperService.uploadJsonToS3(updatedData, 'property/details', cdnKey);
            return finalProduct;
        } catch (error) {
            console.error('Error updating CDN data:', { cdnKey, error });
            throw error;
        }
    }
}