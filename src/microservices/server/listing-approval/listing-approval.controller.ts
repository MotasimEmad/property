import { Controller } from "@nestjs/common";
import { GrpcMethod } from "@nestjs/microservices";
import { UserMicroservice } from "src/product/B2C/services/user-microservice";

@Controller()
export class ListingApprovalController {

    constructor(
        private readonly userMicroservice: UserMicroservice,
    ) {}

    @GrpcMethod('PropertyService', 'ApprovelListing')
    async ApprovelListing(data: { product_mirror_id: string, status: string }): Promise<{ message: string, success: boolean }> {
        try {
            const { product_mirror_id, status } = data;
            const result = await this.userMicroservice.approveListing(product_mirror_id, status);
            return result;
        } catch (error) {
            return this.handleGrpcError(error);
        }
    }

    private handleGrpcError(error: any): { message: string, success: boolean } {
        const errorMessage = error?.message || 'Failed to approve listing';
        console.error('gRPC Error in controller:', errorMessage);
        
        return {
            message: errorMessage,
            success: false
        };
    }
}