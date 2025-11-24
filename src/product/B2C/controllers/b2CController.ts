import { Controller, Get, Post, Body, Param, Delete, Query, Req, Patch, UseGuards, HttpException, HttpStatus, UsePipes, UseFilters, BadRequestException } from '@nestjs/common';
import { validate } from 'class-validator';
import { CreateListingDto } from "../../Common/dto/create-listing.dto";
import { B2CListingService } from "../services/b2-c-listing.service";
import { UpdateListingDto } from "../../Common/dto/update-listing.dto";
import { Request } from 'express';
import { ProductService } from "../../Common/product.service";
import * as process from "node:process";
import { JwtAuthGuard } from "../../../common/guards/jwt-auth.guard";
import { TypesGuard } from "../../../common/guards/types.guard";
import { Types } from "../../../common/decorator/types.decorator";
import { UserType } from "../../../common/enum/type.enum";
import { GibberishPipe } from "../../../sdk/common/pipes/gibberish.pipe";
import { SpamDetectionPipe } from "../../../sdk/common/pipes/spam-detection.pipe";
import { ListingService } from "../../Common/services/listing.service";
import { ListingAddLeadsDto } from "../../Common/dto/listing_add_leads.dto";
import { AllowedContentTypes } from 'src/sdk/core/enum/helper.enum';
import { HelperService } from 'src/product/Common/services/helper.service';
import { SaveSearchDto } from "../../Common/dto/save-search.dto";
import { DeactivateListingsDto } from 'src/product/B2B/dto/deactive-listing.dto';
import { OptionalJwtAuthGuard } from 'src/common/guards/optional-auth.guard';

@Controller()
export class B2CController {
  constructor(
    private readonly listingService: ListingService,
    private readonly B2CService: B2CListingService,
    private readonly productService: ProductService,
    private readonly helperService: HelperService
  ) {}

  @Post('b2c/check-gibberish')
  async checkGibberish(@Body() data: any) {
    try {
      const pipe = new GibberishPipe();
      const result = pipe.transform(data);
      return {
        success: true,
        message: 'No gibberish detected',
        data: result
      };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Post('b2c/save_search')
  async saveSearch(@Body() saveSearchDto: SaveSearchDto, @Req() req: any) {
    try {
      const { user } = req;
      return await this.B2CService.saveSearch(saveSearchDto, user);
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Post('b2c/add_new')
  @UsePipes(GibberishPipe, SpamDetectionPipe)
  async createProperty(@Body() createListingDto: CreateListingDto, @Req() req: any) {
    try {
      const { user } = req;
      return await this.listingService.createProperty(createListingDto, user, 'B2C');
    } catch (error) {
      console.error('Error in createProperty:', error);
      throw error;
    }
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Patch('b2c/update/:id')
  async updateProperty(@Param('id') id: number, @Body() updateListingDto: UpdateListingDto, @Req() req: any) {
    try {
      const { user } = req;
      return await this.listingService.updateProperty(id, updateListingDto, user)
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('b2c/filter')
  async filterProperties(@Query('page') page: number = 1, @Query('limit') limit: number = 20, @Req() request: Request) {
    return await this.B2CService.filterProperties(page, limit, request);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('b2c/get_details/:id')
  async getPropertyDetails(@Param('id') id: string) {
    try {
      return await this.B2CService.getPropertyDetailsFromS3(id);
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('b2c/get_details_from_s3/:s3Key')
  async getPropertyDetailsFromS3(@Param('s3Key') s3Key: string) {
    try {
      return { data: (await this.B2CService.getPropertyDetailsFromS3(s3Key)) };
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Delete('b2c/delete/:id')
  async deleteProperty(@Param('id') id: number, @Req() request: any) {
    return await this.B2CService.deleteProperty(id, request);
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Patch('b2c/update_listing_status')
  async deactivateListings(@Body() body: { ids: number[]; status: 'active' | 'inactive' }, @Req() request: Request) {
    const data= await this.B2CService.deactivateListings(body.ids, body.status, request);
    return { data: data.message || 'Listings updated successfully.' };
  }

  @Get('b2c/get_featured')
  async getFeaturedProperty(@Req() request: Request) {
    return { data: (await this.B2CService.getFeaturedProperty(request)) };
  }

  @Get('b2c/get_similar/:id')
  async getSimilarProperties(@Param('id') id: number) {
    return { data: (await this.B2CService.getSimilarProperties(id)) };
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Post('b2c/generate_reference_number')
  async generateReferenceNumber() {
    return { data: (await this.productService.generateReferenceNumber()) };
  }

  @Post('b2c/submit_report')
  submitReport() {
    return 'submitReport';
  }

  @Get('b2c/get_real_estate_agencies')
  getRealEstateAgencies() {
    return this.productService.getRealEstateAgencies();
  }

  @Get('properties/*path')
  async getPropertyMenus(@Req() request: Request) {
    const dynamicPath = request.url.replace('/properties/', '').split('?')[0].replace(/\/+$/, '');
    return { data: (await this.B2CService.getPropertyMenus(dynamicPath)) };
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Get('get_new_listing_menu')
  async getNewListingMenu(@Req() req: any) {
    return { data: (this.B2CService.getNewListingMenu()) };
  }


  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Get('b2c/listing_edit_mode/:id')
  async listingEditMode(@Param('id') id: number) {
    return { data: await this.B2CService.listingEditMode(id) };
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Post("b2c/media/upload")
  async uploadToS3(@Req() req: Request): Promise<any> {
    const imgName = await this.helperService.uploadToS3(req, 'properties', 'PROPERTY/IMAGES', AllowedContentTypes.IMAGES);
    return { data: imgName };
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Post("b2c/document/upload")
  async uploadDocuments(@Req() req: Request): Promise<any> {
    const docName = await this.helperService.uploadToS3(req, 'properties', 'PROPERTY/DOCUMENTS', AllowedContentTypes.DOCUMENTS);
    return { data: docName };
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Types(UserType.INDIVIDUAL)
  @Delete("b2c/media/delete")
  async deleteFromS3(@Body() body: any): Promise<any> {
    const { url } = body;
    if (!url) {
      throw new HttpException('URL is required', HttpStatus.BAD_REQUEST);
    }
    for (const u of url) {
      return await this.helperService.deleteUrlFromS3(u);
    }
  }


  // Leads
  @UseGuards(JwtAuthGuard)
  @Post('b2c/add_leads')
  async addLeads(@Body() listingAddLeadsDto: ListingAddLeadsDto, @Req() req: any) {
    try {
      const { user } = req;
      return await this.B2CService.addLeads(listingAddLeadsDto, user);
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ---------------------------------------------------------------------------------------------------------------- //

  @Get('grouped')
  async getGroupedCategories() {
    return await this.B2CService.getCategoryPathGroups();
  }

  @Get('getShowIf')
  async getFieldsWithShowIf() {
    return await this.B2CService.getFieldsWithShowIf();
  }

  // ---------------------------------------------- //

  @UseGuards(JwtAuthGuard)
  @Post('favourite/:productMirrorId')
  async addToFavourite(@Req() req: any, @Param('productMirrorId') productMirrorId: string) {
    const { user } = req;
    const result = await this.B2CService.addToFavourite(user.userId, productMirrorId);
    return { data: 'Favourite added successfully.' };
  }

  @UseGuards(JwtAuthGuard)
  @Delete('favourite/:productMirrorId')
  async deleteFavourite(@Req() req: any, @Param('productMirrorId') productMirrorId: string) {
    const { user } = req;
    const result = await this.B2CService.deleteFavourite(user.userId, productMirrorId);
    return { data: 'Favourite deleted successfully.' };
  }

  // ----------------------------------------------- //

}