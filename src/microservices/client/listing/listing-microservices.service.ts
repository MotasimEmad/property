import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { lastValueFrom, Observable } from 'rxjs';

interface ListingServiceGrpc {
    CreateProductMirror(data: {
        product_id: number;
        user_id: string;
        cdn_key: string;
        module: string;
        country_code: string;
        snap_data: string;
        status: string;
        image_processing: string;
    }): Observable<{
        message: string;
        product_mirror_id: string;
    }>;

    UpdateProductMirror(data: {
        product_mirror_id: string;
        user_id: string;
        cdn_key: string;
        module: string;
        country_code: string;
        snap_data: string;
        status: string;
        image_processing: string;
    }): Observable<{
        message: string;
    }>;

    DeleteProductMirror(data: {
        product_mirror_id: string;
    }): Observable<{
        message: string;
    }>;

    DeactivateListing(data: {
        countryCode: string;
        userId: string;
        productId: string;
        newStatus: string;
        oldStatus: string;
        module: string;
    }): Observable<{
        countryCode: string;
        userId: string;
        productId: string;
        newStatus: string;
        oldStatus: string;
        module: string;
    }>;

    CreateUserSearch(data: {
        title: string;
        userId: string;
        countryCode: string;
        module: string;
        path: string;
        notify_email: string;
        filters: string;
    }): Observable<{
        title: string;
        userId: string;
        countryCode: string;
        module: string;
        path: string;
        notify_email: string;
        filters: string;
        id: string;
        search_id: string;
        createdAt: string;
    }>;

    AddFavourite(data: {
        user_id: string;
        module: string;
        product_mirror_id: string;
    }): Observable<{
        success: boolean;
        message: string;
    }>;

    DeleteFavourite(data: {
        user_id: string;
        module: string;
        product_mirror_id: string;
    }): Observable<{
        success: boolean;
        message: string;
    }>;

    CheckListingStatus(data: {
        listing_id: number;
    }): Observable<{
        status: string;
    }>;
}

@Injectable()
export class ListingMicroService implements OnModuleInit {
    private listingService: ListingServiceGrpc;

    constructor(
        @Inject('LISTING_SERVICE') private readonly client: ClientGrpc,
    ) { }

    onModuleInit() {
        this.listingService = this.client.getService<ListingServiceGrpc>('ListingService');
    }

    async createProductMirror(product_id: number, user_id: string, cdn_key: string, module: string, country_code: string, snap_data: string, status: string, image_processing: string) {
        try {
            const result = await lastValueFrom(this.listingService.CreateProductMirror({ product_id, user_id, cdn_key, module, country_code, snap_data, status, image_processing }));
            console.log('Product mirror gRPC response:', result);
            return result;
        } catch (error) {
            console.error('gRPC call failed:', error);
            throw error;
        }
    }

    async updateMirroringProduct(product_mirror_id: string, user_id: string, cdn_key: string, module: string, country_code: string, snap_data: string, status: string, image_processing: string) {
        try {
            const result = await lastValueFrom(this.listingService.UpdateProductMirror({ product_mirror_id, user_id, cdn_key, module, country_code, snap_data, status, image_processing }));
            console.log('Update Product Mirror gRPC response:', result);
            return result;
        } catch (error) {
            console.error('gRPC call failed:', error);
            throw error;
        }
    }

    async deleteProductMirror(product_mirror_id: string) {
        try {
            const result = await lastValueFrom(this.listingService.DeleteProductMirror({ product_mirror_id }));
            console.log('Delete Product Mirror gRPC response:', result);
            return result;
        } catch (error) {
            console.error('gRPC call failed:', error);
            throw error;
        }
    }

    async createUserSearch(title: string, userId: string, countryCode: string, module: string, path: string, notify_email: string, filters: string) {
        try {
            const filtersString = typeof filters === 'object' ? JSON.stringify(filters) : filters;
            const result = await lastValueFrom(
                this.listingService.CreateUserSearch({
                    title,
                    userId,
                    countryCode,
                    module: module,
                    path: path,
                    notify_email: notify_email,
                    filters: filtersString,
                })
            );
            console.log('createUserSearch gRPC response:', result);
            return result;
        } catch (error) {
            console.error('gRPC call failed:', error.message);
            throw error;
        }
    }

    async deactivateListing(countryCode: string, userId: string, productId: string, newStatus: string, oldStatus: string, module: string) {
        try {
            const result = await lastValueFrom(this.listingService.DeactivateListing({ countryCode, userId, productId, newStatus, oldStatus, module }));
            console.log('DeactivateListing gRPC response:', result);
            return result;
        } catch (error) {
            console.error('gRPC call failed:', error);
            throw error;
        }
    }

    async addToFavourite(user_id: string, module: string, product_mirror_id: string) {
        try {
            const result = await lastValueFrom(this.listingService.AddFavourite({ user_id, module, product_mirror_id }));
            console.log('Add To FAV gRPC response:', result);
            return result;
        } catch (error) {
            console.error('gRPC call failed:', error);
            throw error;
        }
    }

    async deleteFavourite(user_id: string, module: string, product_mirror_id: string) {
        try {
            const result = await lastValueFrom(this.listingService.DeleteFavourite({ user_id, module, product_mirror_id }));
            console.log('Delete FAV gRPC response:', result);
            return result;
        } catch (error) {
            console.error('gRPC call failed:', error);
            throw error;
        }
    }

    async getProductStatus(listing_id: number) {
        try {
            const result = await lastValueFrom(this.listingService.CheckListingStatus({ listing_id }));
            console.log('Fetching Product status gRPC response:', result);
            return result;
        } catch (error) {
            console.error('Fetching Product status gRPC call failed:', error);
            throw error;
        }
    }
}