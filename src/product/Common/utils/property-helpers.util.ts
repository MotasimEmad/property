export async function createProductMirror(listingMicroservicesService, data) {
    try {
        return await listingMicroservicesService.createProductMirror(
            data.product_id,
            data.user_id,
            data.cdn_key,
            process.env.MODULE || 'properties',
            process.env.COUNTRY_CODE || 'ae',
            data.snap_data,
            data.status
        );
    } catch (error) {
        throw new Error(`Failed to create product mirror: ${error.message}`);
    }
}

export async function updateMirroringProduct(listingMicroservicesService, data) {
    try {
        return await listingMicroservicesService.updateMirroringProduct(
            data.product_mirror_id,
            data.user_id,
            data.cdn_key,
            process.env.MODULE || 'properties',
            process.env.COUNTRY_CODE || 'ae',
            data.snap_data,
            data.status
        );
    } catch (error) {
        throw new Error(`Failed to update product mirror: ${error.message}`);
    }
}
