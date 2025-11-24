import { Listing } from "../entities/listing.entity";
import { ListingStatusEnum } from "../enums/listing.status.enum";
import { ListingRejectedTypesEnum } from "../enums/listing.rejected.types.enum";
import { CategoryPath } from "../../../sdk/core/entity/category/category-path.entity";
import { Repository } from "typeorm";

export function getAddressInfo(listing) {
    return {
        latitude: listing.userAddress?.address?.latitude || null,
        longitude: listing.userAddress?.address?.longitude || null,
        address: listing.userAddress?.address?.full_name || null,
        unit_number: listing.userAddress?.unit_number || null,
    };
}

export function getListingSpecifications(listing: any) {
    const specsMap = {
        Bedroom: 'listing.bedrooms.value',
        Bathroom: 'listing.bathrooms.value',
        Area: 'area'
    };
    return Object.entries(specsMap)
        .map(([label, path]) => {
            let value = getNestedValue(listing, path);

            if (!value) return null;

            // Append ' sqft' to Area value
            if (label === 'Area') {
                value = `${value} sqft`;
            }

            return { label, value };
        })
        .filter(Boolean); // This removes any null entries
}

export function getSpecifications(listing: any) {
    const specsMap = {
        Bedroom: 'listingFeatures.bedrooms.value',
        Bathroom: 'listingFeatures.bathrooms.value',
        Area: 'area',
    };

    return Object.entries(specsMap)
        .map(([label, path]) => {
            let value = getNestedValue(listing, path);

            if (!value) return null;

            // Append ' sqft' to Area value
            if (label === 'Area') {
                value = `${value} sqft`;
            }

            return { label, value };
        })
        .filter(Boolean);
}

export async function getItemOverview(listing: Listing | null, categoryPathRepository: Repository<CategoryPath>) {
    // First get the dynamic values from the listing
    const specsMap = {
        Furnishing: 'listingFeatures.furnishing.value',
        'Updated At': 'updated_at',
        'Property Status': 'propertyStatus.value'
    };

    const dynamicItems = Object.entries(specsMap)
        .map(([label, path]) => {
            const value = getNestedValue(listing, path);
            if (!value) return null;

            // Check if this looks like a date and format it
            const formattedValue = formatIfDate(value);
            return { label, value: formattedValue };
        })
        .filter(Boolean);

    function formatIfDate(value: any): any {
        // Try to parse the value as a date
        const date = new Date(value);

        // Check if it's a valid date
        if (date instanceof Date && !isNaN(date.getTime())) {
            return formatDateWithOrdinal(date);
        }

        return value; // Return original value if not a date
    }

    // Compute property age from listing.buildingDetails.completion_year
    const completionYear = getNestedValue(listing, 'buildingDetails.at_completion_year');

    const hardcodedItems: any = [];

    if (completionYear && !isNaN(completionYear)) {
        const currentYear = new Date().getFullYear();
        const difference = currentYear - completionYear;

        if (difference < 0) {
            hardcodedItems.push({
                label: 'Property Age',
                value: 'Not Ready Yet'
            });
        } else {
            hardcodedItems.push({
                label: 'Property Age',
                value: `${difference} Year${difference > 1 ? 's' : ''}`
            });
        }
    }

    hardcodedItems.push({
        label: 'Type',
        value: listing?.categoryPath?.category ? listing?.categoryPath?.category?.name.charAt(0).toUpperCase() + listing?.categoryPath?.category?.name.slice(1) : '',
    });

    hardcodedItems.push({
        label: 'Purpose',
        value: listing?.purpose
    });

    // Combine both arrays and return
    return [...hardcodedItems, ...dynamicItems];
}


export function getBuildingDetails(listing: Listing | null) {
    const specsMap = {
        'Parking Spaces': 'buildingDetails.parking_spaces',
        Floor: 'buildingDetails.floor',
        'Elevators': 'buildingDetails.elevators_in_building'
    };

    const dynamicItems = Object.entries(specsMap)
        .map(([label, path]) => {
            const value = getNestedValue(listing, path);
            return value ? { label, value } : null;
        })
        .filter(Boolean); // This removes any null entries

    // Add hardcoded values
    const hardcodedBuildingDetails = [
        {
            "label": "Building Name",
            "value": "GHALIA"
        }
    ];

    // Combine both arrays and return
    return [...dynamicItems, ...hardcodedBuildingDetails];
}

export function getValidationInformation() {
    return [
        {
            "label": "Developer",
            "value": "DAMAC DEVELOPMENT (LLC)"
        },
        {
            "label": "Balcony Size",
            "value": "161 sqft"
        },
        {
            "label": "Parking Availability",
            "value": true
        },
        {
            "label": "Usage",
            "value": "Residential"
        },
        {
            "label": "Source",
            "value": "Dubai Land Department (DLD)"
        }
    ];
}

function getNestedValue(obj: any, path: string) {
    return path.split('.')
        .reduce((prev, curr) => prev && prev[curr] !== null && prev[curr] !== undefined ? prev[curr] : null, obj);
}

export function generateDetailsUrl(id: any) {
    return `/properties/${id}`;
}

export function formatListings(listings: any, status: string, rejected_type: string, userReferenceRepository: any, listingLogRepository: any, optionsRepository: any, listingBaseUrl: string): any {
    return Promise.all(listings.map(async (listing) => {
        const owner = await userReferenceRepository.findOne({
            where: { userId: listing.userId },
        });

        const ownerInfo = {
            id: owner?.userId,
            first_name: owner?.firstName,
            last_name: owner?.lastName,
            email: owner?.email,
            profile_picture: owner?.profile_picture
        };

        const lastActivity = await listingLogRepository.findOne({
            where: { listing_id: listing.id },
            order: { created_at: 'DESC' },
            select: ['id', 'created_at', 'description', 'action']
        });

        const rentFrequency = await optionsRepository.findOne({ where: { id: Number(listing.rent_frequency) } });

        // Handle media with proper URL prefixing
        const mediaWithUrls = (listing.mediaJson || []).map((media: any) => {
            return {
                id: media.id,
                url: `${listingBaseUrl}${media.url}`,
                position: media.position
            };
        });

        return {
            id: listing.id,
            media: mediaWithUrls[0],
            title: listing.at_title,
            specifications: await listingSpecication(listing, optionsRepository),
            module: 'properties',
            owner: ownerInfo,
            category: {
                id: listing?.category_path_id,
                label: listing?.category_name ? capitalizeFirstLetter(listing?.category_name) : 'Unknown Category',
                path: listing?.category_path ? listing?.category_path.replace(/\./g, '/') : 'unknown/category/path'
            },
            price: listing.price,
            currency: listing.currency,
            reference_number: listing.at_reference_number,
            rent_frequency: rentFrequency?.value,
            slug: generateDetailsUrl(listing.id),
            created_at: listing.created_at,
            updated_at: listing.updated_at,
            status: listing.status,
            ...(status === ListingStatusEnum.ACTIVE && {
                performance: null,
                permit_status: "Valid",
                permit_number: listing.at_permit_number,
                auto_renew: listing.auto_renew,
                activity: lastActivity ? lastActivity : null,
                expire_at: listing.dateDetails ? listing.dateDetails?.expires_at : null,
            }),
            ...(status === ListingStatusEnum.REJECTED && {
                permit_status: "Valid",
                details: 'details',
                rejection_reason: rejected_type === ListingRejectedTypesEnum.MODERATION_FAILED ? 'Rejection Reason' : undefined
            })
        }
    }));
}

export async function listingSpecication(listing: any, optionsRepository: any): Promise<any> {
    const bedroomId = Number(listing?.bedrooms || listing?.listingFeatures?.bedrooms?.id);
    const bathroomId = Number(listing?.bathrooms || listing?.listingFeatures?.bathrooms?.id);

    const bedroom = bedroomId ? await optionsRepository.findOne({ where: { id: bedroomId } }) : null;
    const bathroom = bathroomId ? await optionsRepository.findOne({ where: { id: bathroomId } }) : null;

    const specifications = [
        bedroom?.value && {
            label: 'Beds',
            value: bedroom.value,
            icon: 'assets/icons/bedroom.svg',
        },
        bathroom?.value && {
            label: 'Baths',
            value: bathroom.value,
            icon: 'assets/icons/bathroom.svg',
        },
        listing?.area && {
            label: 'Area',
            value: `${listing.area} sqft`,
            icon: 'assets/icons/area.svg'
        }
    ].filter(Boolean); // Removes null or undefined entries

    return specifications;
}


function formatDateWithOrdinal(date) {
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'long' });
    const year = date.getFullYear();

    // Add ordinal suffix (1st, 2nd, 3rd, 4th, etc.)
    const getOrdinalSuffix = (day) => {
        if (day > 3 && day < 21) return 'th';
        switch (day % 10) {
            case 1: return 'st';
            case 2: return 'nd';
            case 3: return 'rd';
            default: return 'th';
        }
    };

    return `${day}${getOrdinalSuffix(day)} ${month} ${year}`;
}

function capitalizeFirstLetter(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
