import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { CoinsCheckService } from './coins-check.service';

@Module({
    imports: [
        ClientsModule.register([
            {
                name: 'COIN_SERVICE',
                transport: Transport.GRPC,
                options: {
                    url: `${process.env.COINS_MICROSERVICE_URL}`,
                    package: 'coins',
                    protoPath: 'src/proto/client/coins.proto',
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
    providers: [CoinsCheckService],
    exports: [CoinsCheckService],
})
export class CoinsMicroservicesModule {}