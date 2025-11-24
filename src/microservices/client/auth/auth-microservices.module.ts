import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import {AuthMicroservicesService} from "./auth-microservices.service";

@Module({
    imports: [
        ClientsModule.register([
            {
                name: 'AUTH_SERVICE',
                transport: Transport.GRPC,
                options: {
                    url: `${process.env.AUTH_MICROSERVICE_URL}`,
                    package: 'auth',
                    protoPath: 'src/proto/client/auth.proto',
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
    providers: [AuthMicroservicesService],
    exports: [AuthMicroservicesService],
})
export class AuthMicroservicesModule {}