import { Global, Module } from '@nestjs/common';
import { ElasticsearchModule } from '@nestjs/elasticsearch';

@Global()
@Module({
    imports: [
        ElasticsearchModule.registerAsync({
            useFactory: async () => ({
                node: 'http://161.97.122.119:32586',
                auth: {
                    username: 'elastic',
                    password: 'admin',
                },
                ssl: {
                    rejectUnauthorized: false
                },
                maxRetries: 3,
                requestTimeout: 30000,
                sniffOnStart: false,
            }),
        }),
    ],
    exports: [ElasticsearchModule],
})
export class GlobalElasticsearchModule {}