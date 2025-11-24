import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import {TypeOrmModule} from "@nestjs/typeorm";
import {Listing} from "./entities/listing.entity";
import {ListingRentalDetails} from "./entities/listing-rental-details.entity";
import {ListingBuyDetails} from "./entities/listing-buy-details.entity";
import {ListingOffPlanDetails} from "./entities/listing-off-plan-details.entity";
import {ListingNearByPlaces} from "./entities/listing-near-by-places.entity";
import {ListingBuildingDetails} from "./entities/listing-building-details.entity";
import {ListingRejectDetails} from "./entities/listing-reject-details.entity";
import {ListingDatesDetails} from "./entities/listing-dates-details.entity";
import {ListingFeatures} from "./entities/listing-features.entity";
import {ListingMedia} from "./entities/listing-media.entity";
import {B2CController} from "../B2C/controllers/b2CController";
import {B2CListingService} from "../B2C/services/b2-c-listing.service";
import {ReferenceNumberService} from "./services/reference_number.service";
import {ReferenceNumberRepository} from "./repositories/reference_number.repository";
import {B2CListingRepository} from "../B2C/repositories/b2-c-listing-repository.service";
import {PaginationService} from "./services/pagination.service";
import {B2BController} from "../B2B/controllers/b2b.controller";
import {B2BListingService} from "../B2B/services/b2-b-listing.service";
import {B2BListingRepository} from "../B2B/repositories/b2-b-listing-repository.service";
import {Filter} from "../../sdk/core/entity/filters/filter.entity";
import {CategoryPath} from "../../sdk/core/entity/category/category-path.entity";
import {PropertyContainerSeederService} from "./services/seed/container.seed";
import {Container} from "../../sdk/core/entity/form/container.entity";
import {Attribute} from "../../sdk/core/entity/form/attribute.entity";
import {Field} from "../../sdk/core/entity/form/field.entites";
import {FilterSeederService} from "./services/seed/filter.seed";
import {Options} from "../../sdk/core/entity/filters/option.entity";
import {FieldOptionMap} from "../../sdk/core/entity/form/field-option-map.entities";
import {CoreModule} from "../../sdk/core/core.module";
import {ElasticsearchService} from "@nestjs/elasticsearch";
import { HttpModule } from "@nestjs/axios";
import { SpamDetectionService } from "./services/spam-detection.service";
import { SpamDetectionPipe } from "../../sdk/common/pipes/spam-detection.pipe";

@Module({
  imports: [TypeOrmModule.forFeature([
    Listing,
    ListingRentalDetails,
    ListingBuyDetails,
    ListingOffPlanDetails,
    ListingNearByPlaces,
    ListingBuildingDetails,
    ListingRejectDetails,
    ListingDatesDetails,
    ListingFeatures,
    ListingMedia,
    Filter,
    CategoryPath,
    Container,
    Attribute,
    Field,
    Options,
    FieldOptionMap,
  ]), 
  CoreModule,
  HttpModule.register({
    timeout: 10000,
    maxRedirects: 5
  })],

  controllers: [ProductController, B2CController, B2BController],
  providers: [
      ProductService,
      B2CListingService,
      B2BListingService,
      ReferenceNumberService,
      ReferenceNumberRepository,
      B2CListingRepository,
      B2BListingRepository,
      PaginationService,
      ProductController,
      PropertyContainerSeederService,
      FilterSeederService,
      ElasticsearchService,
      SpamDetectionService,
      SpamDetectionPipe,
  ],

    exports: [ElasticsearchService],
})
export class ProductModule {}