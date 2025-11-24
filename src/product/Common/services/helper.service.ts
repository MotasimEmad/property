import { BadRequestException, Injectable, Logger, } from "@nestjs/common";
import { Upload } from '@aws-sdk/lib-storage';
import { DeleteObjectCommand, GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Request } from "express";
import * as sharp from 'sharp';
import * as crypto from 'crypto';
import { PassThrough } from "stream";
import { generateDetailsUrl, getBuildingDetails, getItemOverview, getValidationInformation, listingSpecication } from "../utils/property-response.util";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { UserReference } from "../entities/user-reference.entity";
import { ConfigService } from "@nestjs/config";
import { Options } from "src/sdk/core/entity/filters/option.entity";
import { CategoryPath } from "src/sdk/core/entity/category/category-path.entity";
import { Readable } from "typeorm/browser/platform/BrowserPlatformTools";

@Injectable()
export class HelperService {
    private s3Client: S3Client;
    private bucket: any;
    private region: any;

    constructor(
        private readonly configService: ConfigService,
        @InjectRepository(Options)
        private readonly optionsRepository: Repository<Options>,
        @InjectRepository(UserReference)
        private readonly userReferenceRepository: Repository<UserReference>,
        @InjectRepository(CategoryPath)
        private readonly categoryPathRepository: Repository<CategoryPath>,
    ) {
        this.region = process.env.REGION || 'eu-central-2';
        this.bucket = process.env.BUCKETNAME || '5ynd-staging-cloud-bucket';

        this.s3Client = new S3Client({
            region: this.region,
            endpoint: `https://s3.${this.region}.wasabisys.com`,
            credentials: {
                accessKeyId: process.env.ACCESSKEYID || 'D437VC8UYCZZMZ42OFZB',
                secretAccessKey: process.env.SECRETACCESSKEY || 'ziRdzzzXA2Sp5NRMPytAeHz3JC2dv8dsEg8ur5GH',
            },
            forcePathStyle: true, // Needed for Wasabi
        });
    }

    async uploadToS3(req: Request, prefix?: string, folder?: string, allowedTypes?: string[]) {
        const contentType = req.headers['content-type'] || 'application/octet-stream';

        if (allowedTypes && !allowedTypes.includes(contentType)) {
            throw new BadRequestException(`Unsupported content type: ${contentType}`);
        }

        const uuid = crypto.randomUUID ? crypto.randomUUID() : require('uuid').v4();
        const timestamp = Date.now();
        const ext = contentType.split('/')[1] || 'bin';

        const filenameBase = `${prefix || 'upload'}-${timestamp}-${uuid}`;
        const originalKey = folder ? `${folder}/${filenameBase}.${ext}` : `${filenameBase}.${ext}`;
        const thumbKey = folder ? `${folder}/${filenameBase}-thumb.${ext}` : `${filenameBase}-thumb.${ext}`;
        const processedImageKey = folder ? `${folder}/${filenameBase}-wm.${ext}` : `${filenameBase}-wm.${ext}`;

        // Create streams for each upload
        const originalStream = new PassThrough();
        const thumbnailStream = new PassThrough();
        const processedImageStream = new PassThrough();

        // Pipe the incoming request into each stream
        req.pipe(originalStream); // for original upload
        req.pipe(thumbnailStream); // thumbnail
        req.pipe(processedImageStream); // processed image

        // Upload original image directly from stream
        const originalUpload = new Upload({
            client: this.s3Client,
            params: {
                Bucket: this.bucket,
                Key: originalKey,
                Body: originalStream,
                ContentType: contentType,
            },
        });

        const thumbnailUpload = new Upload({
            client: this.s3Client,
            params: {
                Bucket: this.bucket,
                Key: thumbKey,
                Body: thumbnailStream,
                ContentType: contentType,
            },
        });

        const processedImageUpload = new Upload({
            client: this.s3Client,
            params: {
                Bucket: this.bucket,
                Key: processedImageKey,
                Body: processedImageStream,
                ContentType: contentType,
            },
        });

        await Promise.all([originalUpload.done(), thumbnailUpload.done(), processedImageUpload.done()]);

        const baseUrl = process.env.S3_BASE_URL || `https://s3.${this.region}.wasabisys.com/${this.bucket}/`;

        return {
            key: originalKey,
            url: `${baseUrl}${originalKey}`,
        };
    }

    async deleteUrlFromS3(url: string) {
        try {
            const baseUrl = process.env.S3_BASE_URL || `https://s3.${this.region}.wasabisys.com/${this.bucket}/`;
            const key = url.replace(baseUrl, '');
            const deleteParams = {
                Bucket: this.bucket,
                Key: key,
            };

            await this.s3Client.send(new DeleteObjectCommand(deleteParams));
            return { message: 'S3 image deleted successfully' };
        } catch (error) {
            throw new BadRequestException(
                `Failed to delete file from S3: ${error.message}`
            );
        }
    }

    async uploadJsonToS3(data: any, folder?: string, fileName?: string) {
        const contentType = 'application/json';
        const key = folder ? `${folder}/${fileName}.json` : `${fileName}.json`;
        const params = {
            Bucket: this.bucket,
            Key: key,
            Body: JSON.stringify(data),
            ContentType: contentType,
        };
        const upload = new Upload({ client: this.s3Client, params });
        await upload.done();
        const baseUrl = process.env.S3_BASE_URL || `https://s3.${this.region}.wasabisys.com/${this.bucket}/`;
        return `${baseUrl}${key}`;
    }

    async getJsonFromS3(key: string) {
        const params = {
            Bucket: this.bucket,
            Key: key,
        };
        const command = new GetObjectCommand(params);
        const response = await this.s3Client.send(command);
        if (!response.Body) {
            throw new BadRequestException('No data found in S3 object response.');
        }
        const data = await response.Body.transformToString();
        return JSON.parse(data);
    }

    async generateS3Key(title?: string): Promise<string> {
        const currentDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
        const uuid = crypto.randomUUID ? crypto.randomUUID() : require('uuid').v4();
        return `${currentDate}-${title}-${uuid}`;
    }

    async getPropertyDetails(property: any): Promise<any> {
        const owner = await this.userReferenceRepository.findOne({
            where: { userId: property?.listing?.userId },
        });

        const ownerInfo = {
            id: owner?.userId,
            first_name: owner?.firstName,
            last_name: owner?.lastName,
            email: owner?.email,
            profile_picture: owner?.profile_picture
        };

        const listingBaseUrl = this.configService.get<string>('S3_BASE_URL');
        const mediaItems = Array.isArray(property?.listing?.listingMedia)
            ? property.listing.listingMedia
            : (property.listing?.listingMedia ? [property.listing.listingMedia] : []);

        const mediaWithUrls = mediaItems.map((media: any) => `${media.processed_url}`);

        const amenityIds = property.listing?.listingFeatures?.amenities || [];

        // Fetch full option entities based on IDs
        let amenitiesData: any = [];
        if (Array.isArray(amenityIds) && amenityIds.length > 0) {
            const amenities = await this.optionsRepository.find({
                where: {
                    id: In(amenityIds),
                },
                select: ['value']
            });
            amenitiesData = amenities.map(option => ({
                title: option.value,
                image: option.optionIcon ? `${listingBaseUrl}${option.optionIcon.icon}` : null
            }));
        }

        const rentFrequencyId = Number(property.listing?.rentalDetails?.rentFrequency?.id);
        const rentFrequency = rentFrequencyId ? await this.optionsRepository.findOne({ where: { id: rentFrequencyId } }) : null;
        const categoryPathObject = property.listing?.categoryPath?.id ? await this.categoryPathRepository.findOne({ where: { id: property.listing?.categoryPath?.id }, relations: ['category'] }) : await this.categoryPathRepository.findOne({ where: { id: property.listing?.category_path_id }, relations: ['category'] });

        return {
            id: property.listing?.id,
            object_id: property.listing?.cdn_key,
            product_mirror_id: property.listing?.product_mirror_id,
            media: mediaWithUrls,
            title: property.listing?.at_title,
            category: {
                id: categoryPathObject?.id,
                label: categoryPathObject?.category?.label,
                path: categoryPathObject?.path.replace(/\./g, '/')
            },
            description: property.listing?.at_description,
            specifications: await listingSpecication(property.listing, this.optionsRepository),
            item_overview: await getItemOverview(property.listing, this.categoryPathRepository),
            building_details: getBuildingDetails(property.listing),
            module: 'properties',
            owner: ownerInfo,
            address: {
                latitude: 17.151145,
                longitude: 54.019385,
                address: property.listing?.address,
                unit_number: property.listing?.at_unit_number
            },
            price: property.listing?.price,
            rent_frequency: rentFrequency?.value,
            status: property.listing?.status,
            currency: property.listing?.currency,
            reference_number: property.listing?.at_reference_number,
            slug: generateDetailsUrl(property.listing?.id),
            qr_code: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg',
            validation_information: getValidationInformation(),
            business_center: property.listing?.listingFeatures?.at_property_business_center,
            favourite_modified: property.modified || false,
            created_at: property?.listing?.created_at,
            posted_at: property?.dateDetails?.posted_at,
            amenities: amenitiesData,
        };
    }
}

export const getownerInfo = (user: any) => {
    return {
        id: user.userId,
        first_name: user.firstName,
        last_name: user.lastName,
        email: user.email,
        profile_picture: user.profile_picture
    };
};