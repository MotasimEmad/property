import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import {ListingMicroService} from "./listing-microservices.service";

@Module({
    imports: [
        ClientsModule.register([
            {
                name: 'LISTING_SERVICE',
                transport: Transport.GRPC,
                options: {
                    url: `${process.env.LISTING_MICROSERVICE_URL}`,
                    package: 'listing',
                    protoPath: 'src/proto/client/listing.proto',
                    loader: {
                        keepCase: true,
                        longs: String,
                        enums: String,
                        defaults: true,
                        oneofs: true,
                    },
                },
            },
        ]),
    ],
    providers: [ListingMicroService],
    exports: [ListingMicroService],
})
export class ListingMicroservicesModule {}