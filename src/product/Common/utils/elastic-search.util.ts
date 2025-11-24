import {ElasticsearchService} from "@nestjs/elasticsearch";
import {KeywordService} from "../../../search/services/keyword.service";
import {SynonymService} from "../../../search/services/synonym.service";
import * as process from "node:process";

export async function createOrUpdateElasticsearchRecord(
    is_b2c: boolean,
    product: any,
    status: string,
    elasticsearchService: ElasticsearchService,
    operation: 'create' | 'approve',
    keywordService: KeywordService,
    synonymService: SynonymService,
    userReferenceRepository: any,
    optionsRepository: any
): Promise<void> {
    try {
        // Build the complete document with formatted response in ONE STEP
        const elasticsearchDocument = await buildCompleteElasticsearchDocument(
            product,
            status,
            keywordService,
            synonymService,
            userReferenceRepository,
            optionsRepository
        );

        let targetIndices: string[] = [];

        if (is_b2c) {
            targetIndices = [
                process.env.ES_B2C_INDEX || 'local_b2c_properties',
                process.env.ES_GLOBAL_INDEX || 'local_global_products'
            ];
        } else {
            if (operation === 'create') {
                targetIndices = [process.env.ES_B2B_INDEX || 'local_b2b_properties'];
            } else if (operation === 'approve') {
                targetIndices = [
                    process.env.ES_B2C_INDEX || 'local_b2c_properties',
                    process.env.ES_B2B_INDEX || 'local_b2b_properties',
                    process.env.ES_GLOBAL_INDEX || 'local_global_products'
                ];
            }
        }

        for (const index of targetIndices) {
            try {
                await elasticsearchService.update({
                    index,
                    id: elasticsearchDocument?.product_mirror_id,
                    body: { doc: elasticsearchDocument }
                });
            } catch (updateError) {
                if (updateError.statusCode === 404) {
                    await elasticsearchService.index({
                        index,
                        id: elasticsearchDocument?.product_mirror_id,
                        document: elasticsearchDocument
                    });
                } else {
                    throw updateError;
                }
            }
        }
    } catch (error) {
        console.error('Error updating Elasticsearch index:', {
            productId: product.product_mirror_id,
            error: error.message
        });
    }
}

// UNIFIED function - builds everything including formatted response in ONE go
async function buildCompleteElasticsearchDocument(
    product: any,
    status: string,
    keywordService: KeywordService,
    synonymService: SynonymService,
    userReferenceRepository: any,
    optionsRepository: any
) {
    const p = product?.property ?? product;
    const listingBaseUrl = process.env.S3_BASE_URL || 'https://s3.eu-central-2.wasabisys.com/5ynd-staging-cloud-bucket/';

    // Build keywords
    const titleKw = keywordService.extractFromTitle(p?.at_title);
    const descKw = keywordService.extractFromDescription(p?.at_description, 15);
    const merged = keywordService.mergeKeywords(titleKw, descKw);
    const expanded = await synonymService.expandTerms(merged, 4);

    // Get formatted media URLs
    const mediaArray = formatMediaJson(p?.at_media, p.is_b2c);
    const mediaWithUrls = Array.isArray(mediaArray)
        ? mediaArray.map(media => `${listingBaseUrl}${media}`)
        : [];

    // Fetch related data in parallel for formatting
    const [owner, rentFrequency, specifications] = await Promise.all([
        // Get owner info
        p?.userId ? userReferenceRepository.findOne({
            where: { userId: p.userId }
        }) : Promise.resolve(null),

        // Get rent frequency
        p?.rent_frequency ? optionsRepository.findOne({
            where: { id: p.rent_frequency }
        }) : Promise.resolve(null),

        // Get specifications
        buildSpecificationsFromProduct(p, optionsRepository)
    ]);

    const ownerInfo = owner ? {
        id: owner.userId,
        first_name: owner.firstName,
        last_name: owner.lastName,
        profile_picture: owner.profile_picture
    } : {
        id: null,
        first_name: null,
        last_name: null,
        email: null,
        profile_picture: null
    };

    const categoryInfo = {
        id: p?.categoryPath?.id,
        label: p?.categoryPath?.category?.label || null,
        path: p?.categoryPath?.path?.replaceAll('.', '/') || ''
    };

    const addressInfo = {
        latitude: 17.151145,
        longitude: 54.019385,
        address: p?.address,
        unit_number: p?.at_unit_number
    };

    // Build formatted response directly
    return {
        id: p?.id,
        product_mirror_id: p?.product_mirror_id,
        object_id: p?.cdn_key,
        module: 'properties',
        title: p?.at_title,
        status: status,
        description: p?.at_description,
        category_path_id: p?.categoryPath?.id,
        category_id: p?.categoryPath?.category?.id,
        category_path: p?.categoryPath?.path?.replaceAll('.', '/'),
        category: p?.category,
        sub_category: p?.sub_category,
        purpose: p?.purpose,
        property_status: p?.property_status,
        property_type: p?.propertyType,
        bedrooms: p?.bedrooms?.id ?? null,
        bathrooms: p?.bathrooms?.id ?? null,
        furnishing: p?.furnishing?.id ?? null,
        amenities: p?.amenities,
        rent_is_paid: p?.rent_is_paid ?? null,
        rent_frequency: p?.rent_frequency ?? null,
        paid_by: p?.paid_by ?? null,
        sale_type: p?.sale_type ?? null,
        handover: p?.handover ?? null,
        pre_handover_payment: p?.pre_handover_payment ?? null,
        price: p?.price,
        currency: p?.currency,
        area: p?.area,
        address: p?.address,
        unit_number: p?.at_unit_number,
        reference_number: p?.at_reference_number,
        user_id: p?.userId,
        auto_renew: p?.auto_renew,
        is_featured: p?.is_featured,
        created_at: p?.created_at,
        updated_at: p?.updated_at,
        posted_at: p?.dateDetails?.posted_at,
        refresh_at: new Date(),
        rejected_type: p?.rejected_type,
        media: mediaArray, // Raw media paths
        keywords: expanded,

        // Formatted response for direct API use
        details: {
            id: p?.id,
            status: status,
            object_id: p?.cdn_key,
            product_mirror_id: p?.product_mirror_id,
            media: mediaWithUrls,
            title: p?.at_title,
            categoryObject: JSON.stringify(categoryInfo),
            owner: ownerInfo,
            address: JSON.stringify(addressInfo),
            specifications,
            module: 'properties',
            price: p?.price,
            rent_frequency: rentFrequency?.value || null,
            currency: p?.currency,
            reference_number: p?.at_reference_number,
            slug: `/properties/${p?.id}`,
            posted_at: p?.dateDetails?.posted_at || p?.created_at,
            keywords: expanded,
        }
    };
}

// Build specifications directly from product data
async function buildSpecificationsFromProduct(productData: any, optionsRepository: any): Promise<any[]> {
    const specifications: any = [];

    try {
        // Area specification
        if (productData?.area) {
            specifications.push({
                label: "Area",
                value: `${productData.area} sqft`,
                icon: "assets/icons/area.svg"
            });
        }

        // Parallel fetch of option values
        const optionPromises: any = [];
        const optionFields: any = [];

        if (productData?.bedrooms?.id) {
            optionPromises.push(optionsRepository.findOne({ where: { id: productData.bedrooms.id } }));
            optionFields.push({ type: 'bedrooms', icon: 'bedrooms.svg' });
        }

        if (productData?.bathrooms?.id) {
            optionPromises.push(optionsRepository.findOne({ where: { id: productData.bathrooms.id } }));
            optionFields.push({ type: 'bathrooms', icon: 'bathrooms.svg' });
        }

        if (productData?.furnishing?.id) {
            optionPromises.push(optionsRepository.findOne({ where: { id: productData.furnishing.id } }));
            optionFields.push({ type: 'furnishing', icon: 'furnishing.svg' });
        }

        // Resolve all options at once
        const optionResults = await Promise.all(optionPromises);

        // Build specifications from option results
        optionResults.forEach((option, index) => {
            if (option) {
                const field = optionFields[index];
                specifications.push({
                    label: field.type.charAt(0).toUpperCase() + field.type.slice(1),
                    value: option.value,
                    icon: `assets/icons/${field.icon}`
                });
            }
        });

        return specifications;

    } catch (error) {
        console.error('Error building specifications:', error);
        return specifications;
    }
}

// Your existing formatMediaJson function remains the same
export function formatMediaJson(listingMedia: any[], is_b2c: boolean): any[] {
    if (!Array.isArray(listingMedia)) {
        return [];
    }

    const imagesToProcess = {
        images: listingMedia.map(media => {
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

    return imagesToProcess.images.map(media => media?.thumbnail_img);
}