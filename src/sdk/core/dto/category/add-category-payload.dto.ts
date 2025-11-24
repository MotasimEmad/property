import { IsString, IsOptional, IsNotEmpty, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddCategoryPayloadDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Required field', example: 'Motor or Make', required: true })
  name: string;

  @IsString()
  @IsOptional({ message: 'path_name is required' })
  @ApiProperty({ description: 'Optional Only', example: 'if name is IT', required: false })
  path_name?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({ description: 'Optional only if child', required: false })
  parent_path_id?: number;

  @IsOptional()
  @IsString()
  media?: string;

  @IsOptional()
  @IsNumber()
  position?: number;
}

export class CloneCategoryDto {

  @IsNotEmpty()
  @IsNumber()
  source_category_id: number;

  @IsNotEmpty()
  @IsNumber()
  target_category_id: number;
}

export class UpdateCategoryPositionDto {
  @IsNotEmpty()
  @IsNumber()
  category_path_id: number;

  @IsNotEmpty()
  @IsNumber()
  position: number;
}
