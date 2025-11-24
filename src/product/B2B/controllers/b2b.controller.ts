import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Req,
  UseGuards,
  HttpException,
  HttpStatus,
  Param,
  Patch, 
  Logger,
  UsePipes,
  BadRequestException
} from '@nestjs/common';
import { CreateListingDto } from "../../Common/dto/create-listing.dto";
import { UpdateListingDto } from "../../Common/dto/update-listing.dto";
import { B2BListingService } from "../services/b2-b-listing.service";
import { ListingOwnerDto } from "../dto/listing_owner.dto";
import { B2CListingService } from "../../B2C/services/b2-c-listing.service";
import { JwtAuthGuard } from "../../../common/guards/jwt-auth.guard";
import { Request } from "express";
import { GibberishPipe } from "../../../sdk/common/pipes/gibberish.pipe";
import { SpamDetectionPipe } from "../../../sdk/common/pipes/spam-detection.pipe";
import { DeactivateListingsDto } from '../dto/deactive-listing.dto';
import {TypesGuard} from "../../../common/guards/types.guard";
import {Types} from "../../../common/decorator/types.decorator";
import {UserType} from "../../../common/enum/type.enum";
import {ListingService} from "../../Common/services/listing.service";
import {InjectRepository} from "@nestjs/typeorm";
import {UserReference} from "../../Common/entities/user-reference.entity";
import {Repository} from "typeorm";

@Controller()
export class B2BController {
  constructor(
    private readonly B2BService: B2BListingService,
    private readonly listingService: ListingService,
    @InjectRepository(UserReference) private userReferenceRepository: Repository<UserReference>,
  ) { }

  @Get('get_form')
  getForm() {
    return 'getForm';
  }

  @UseGuards(JwtAuthGuard)
  @Get('b2b/get_logs/:id')
  async getPropertyLogs(@Query('page') page: number = 1, @Query('limit') limit: number = 40, @Param('id') id: number, @Req() request: Request) {
    try {
      return await this.B2BService.getPropertyLogs(page, limit, id, request);
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('b2b/get_users')
  async getUsers() {
    try {
      return { data: (await this.B2BService.getUsers()) };
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('b2b/get_licensed_categories')
  async getLicensedCategories(@Req() req: any) {
    try {
      return { data: (await this.B2BService.getLicensedCategories(req)) };
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard, TypesGuard)
  @Post('b2b/add_new')
  @UsePipes(GibberishPipe, SpamDetectionPipe)
  async createProperty(@Body() createListingDto: CreateListingDto) {
    try {
      if (!createListingDto.at_listing_owner_id) {
        throw new BadRequestException({
          error: {
            at_listing_owner_id: 'Please select a user.'
          }
        });
      }

      const user = await this.userReferenceRepository.findOne({ where: { userId: createListingDto.at_listing_owner_id } });
      return await this.listingService.createProperty(createListingDto, user, 'B2B');
    } catch (error) {
      // Let the global filters handle the error
      throw error;
    }
  }

  @Patch('b2b/update/:id')
  async updateProperty(@Param('id') id: number, @Body() updateListingDto: UpdateListingDto) {
    try {
      const user = await this.userReferenceRepository.findOne({ where: { userId: updateListingDto.at_listing_owner_id } });
      await this.listingService.updateProperty(id, updateListingDto, user);
      return { message: "Property updated successfully." };
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('b2b/listing_edit_mode/:id')
  async listingEditMode(@Param('id') id: number) {
    try {
      return { data: (await this.B2BService.listingEditMode(id)) }
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('b2b/filter')
  async filterProperties(@Query('page') page: number = 1, @Query('limit') limit: number = 40, @Req() request: any) {
    try {
      return await this.B2BService.filterProperties(page, limit, request);
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('b2b/change_listing_owner')
  async changeListingOwner(@Body() listingOwnerDto: ListingOwnerDto) {
    try {
      await this.B2BService.changeListingOwner(listingOwnerDto);
      return { message: 'Owner listing changed successfully.' };
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('b2b/get_leads')
  async getLeads(@Query('page') page: number = 1, @Query('limit') limit: number = 20, @Req() request: any) {
    try {
      return await this.B2BService.getLeads(page, limit, request);
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(JwtAuthGuard)
  @Patch('b2b/update_listing_status')
  async deActivateListings(@Body() deActivateListingsDto: DeactivateListingsDto) {
    try {
      return await this.B2BService.deActivateListings(deActivateListingsDto);
    } catch (error) {
      throw new HttpException(
        error.message || 'Something went wrong',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}