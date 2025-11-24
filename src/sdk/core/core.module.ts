import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

// Entity imports
import { Category } from "./entity/category/category.entity";
import { CategoryAsset } from "./entity/category/category-asset.entity";
import { CategoryPath } from "./entity/category/category-path.entity";
import { Attribute } from "./entity/form/attribute.entity";
import { Container } from "./entity/form/container.entity";
import { Field } from "./entity/form/field.entites";
import { FieldCheck } from "./entity/form/field-check.entity";
import { FieldOptionMap } from "./entity/form/field-option-map.entities";
import { OptionCheck } from "./entity/form/option-check.entity";
import { Filter } from "src/sdk/core/entity/filters/filter.entity";
import { Options } from "src/sdk/core/entity/filters/option.entity";
import { FilterDisplayRule } from "src/sdk/core/entity/filters/filter-display-rule.entity";
import { VersionControl } from "./entity/migration/version-control.entity";
import { CategoryMigration } from "./entity/migration/category-migration.entity";
import { FieldsMigration } from "./entity/migration/fields-migration.entity";
import { AttributesMigration } from "./entity/migration/attributes-migration.entity";
import { FormMigration } from "./entity/migration/form-migration.entity";
import { FilterMigration } from "./entity/migration/filter-migration.entity";
import { DisplayRulesMigration } from "./entity/migration/display-rules-migration.entity";
import { Listing } from "../../product/Common/entities/listing.entity";
import { ListingRentalDetails } from "../../product/Common/entities/listing-rental-details.entity";
import { ListingBuyDetails } from "../../product/Common/entities/listing-buy-details.entity";
import { ListingOffPlanDetails } from "../../product/Common/entities/listing-off-plan-details.entity";
import { ListingNearByPlaces } from "../../product/Common/entities/listing-near-by-places.entity";
import { ListingBuildingDetails } from "../../product/Common/entities/listing-building-details.entity";
import { ListingRejectDetails } from "../../product/Common/entities/listing-reject-details.entity";
import { ListingDatesDetails } from "../../product/Common/entities/listing-dates-details.entity";
import { ListingFeatures } from "../../product/Common/entities/listing-features.entity";
import { ListingMedia } from "../../product/Common/entities/listing-media.entity";

// Controller imports
import { ProductController } from "../../product/Common/product.controller";
import { B2CController } from "../../product/B2C/controllers/b2CController";
import { B2BController } from "../../product/B2B/controllers/b2b.controller";

// Service imports
import { PaginationService } from "../../product/Common/services/pagination.service";
import { ProductService } from "../../product/Common/product.service";
import { B2CListingService } from "../../product/B2C/services/b2-c-listing.service";
import { B2BListingService } from "../../product/B2B/services/b2-b-listing.service";
import { ReferenceNumberService } from "../../product/Common/services/reference_number.service";
import { PropertyContainerSeederService } from "../../product/Common/services/seed/container.seed";
import { FilterSeederService } from "../../product/Common/services/seed/filter.seed";

// Repository imports
import { ReferenceNumberRepository } from "../../product/Common/repositories/reference_number.repository";
import { B2CListingRepository } from "../../product/B2C/repositories/b2-c-listing-repository.service";
import { B2BListingRepository } from "../../product/B2B/repositories/b2-b-listing-repository.service";
import { FilterMap } from "./entity/filters/filter.map";
import { FieldGroupMap } from "./entity/form/field-group-map";
import { OptionIcon } from "./entity/filters/option-icon.entity";
import { PassportModule } from "@nestjs/passport";
import { JwtStrategy } from "../../common/guards/jwt.strategy";
import { HttpModule } from "@nestjs/axios";
import { UserReference } from "../../product/Common/entities/user-reference.entity";
import { UserCategoryLicense } from "./entity/license/user-category-license.entity";
import { LicensedAttribute } from "./entity/license/licensed-attribute.entity";
import { ExceptAttributeLicense } from "./entity/license/except-attribute-license.entity";
import { ListingLog } from "../../product/B2B/entities/listing-log.entity";
import { CoinsMicroservicesModule } from "../../microservices/client/coins/coins-microservices.module";
import { AuthMicroservicesModule } from "../../microservices/client/auth/auth-microservices.module";
import { MainLevelNaming } from "./entity/category/main-level-naming.entity";
import { ListingLeads } from "../../product/B2B/entities/listing-leads.entity";
import { HelperService } from "src/product/Common/services/helper.service";
import { ListingMicroservicesModule } from "../../microservices/client/listing/listing-microservices.module";
import { FilterCategoryPath } from "./entity/category/filter-category-path.entity";
import { FilterCategory } from "./entity/category/filter-category.entity";
import { FilterLevelNaming } from "./entity/category/filter-level-naming.entity";
import { RequiredDocument } from "./entity/category/document.entity";
import { DocumentMap } from "./entity/category/document-map.entity";
import {KeywordService} from "../../search/services/keyword.service";
import {SynonymService} from "../../search/services/synonym.service";
import { UserMicroservice } from "../../product/B2C/services/user-microservice";
import { ListingService } from "../../product/Common/services/listing.service";
import { ListingRepository } from "../../product/Common/repositories/listing-repository.";
import { SpamDetectionModule } from "src/product/Common/spam-detection.module";
import { CategoryPathMaterialized } from "./entity/materialized-view/category-path-mv.entity";

@Module({
  imports: [
    AuthMicroservicesModule,
    CoinsMicroservicesModule,
    ListingMicroservicesModule,
    HttpModule,
    SpamDetectionModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    TypeOrmModule.forFeature([
      // Category entities
      Category,
      CategoryAsset,
      CategoryPath,
      CategoryPathMaterialized,
      UserCategoryLicense,
      MainLevelNaming,
      RequiredDocument,
      DocumentMap,

      // Form entities
      Attribute,
      Container,
      Field,
      FieldCheck,
      FieldOptionMap,
      OptionCheck,
      FieldGroupMap,

      // Filter entities
      Filter,
      FilterCategory,
      FilterCategoryPath,
      FilterLevelNaming,
      Options,
      FilterDisplayRule,

      // Migration entities
      VersionControl,
      CategoryMigration,
      FieldsMigration,
      AttributesMigration,
      FormMigration,
      FilterMigration,
      DisplayRulesMigration,

      // Listing entities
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
      ListingLog,
      FilterMap,
      OptionIcon,
      UserReference,
      LicensedAttribute,
      UserCategoryLicense,
      ExceptAttributeLicense,

      // Leads
      ListingLeads
    ]),
  ],
  controllers: [
    // Product controllers
    ProductController,
    B2CController,
    B2BController
  ],
  providers: [
    JwtStrategy,

    // Product providers
    PaginationService,
    ProductService,
    B2CListingService,
    B2BListingService,
    ReferenceNumberService,
    ReferenceNumberRepository,
    B2CListingRepository,
    B2BListingRepository,

    // Seeder providers
    PropertyContainerSeederService,
    FilterSeederService,
    HelperService,

    ListingService,
    ListingRepository,

    KeywordService, SynonymService,
  ],
  exports: [
    TypeOrmModule,
    B2CListingService,
      B2CListingRepository,
    KeywordService, SynonymService,
  ],
})
export class CoreModule { }