import { Module } from '@nestjs/common';
import { CoreModule } from './sdk/core/core.module';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from "@nestjs/config";
import databaseConfig from "./sdk/config/database.config";
import { ListingApprovalController } from './microservices/server/listing-approval/listing-approval.controller';
import { UserMicroservice } from './product/B2C/services/user-microservice';
import { HelperService } from './product/Common/services/helper.service';
import {GlobalElasticsearchModule} from "./elasticsearch.module";
import {CoinsMicroservicesModule} from "./microservices/client/coins/coins-microservices.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      envFilePath: [`.env.${process.env.NODE_ENV || 'development'}`, '.env'],
    }),

    GlobalElasticsearchModule,

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const dbConfig = configService.get<TypeOrmModuleOptions>('database');
        if (!dbConfig) {
          throw new Error('Database configuration is missing');
        }
        return dbConfig;
      },
    }),
    CoreModule,
    CoinsMicroservicesModule
  ],
  controllers: [ListingApprovalController],
  providers: [UserMicroservice, HelperService],
  exports: [],
})
export class AppModule {}