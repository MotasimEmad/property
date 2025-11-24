import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsNumber,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";

export class CreateFieldDto {
  @IsNotEmpty()
  @IsNumber()
  container_id: number;

  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1, { message: "At least one attribute is required." })
  @ValidateNested({ each: true })
  @Type(() => attributesDto)
  attributes: attributesDto[];
}

export class attributesDto {
  @IsNotEmpty()
  @IsNumber()
  position: number;

  @IsNotEmpty()
  @IsNumber()
  id: number;
}

export class UpdateFieldPositionDto {
  @IsNotEmpty()
  @IsNumber()
  field_id: number;

  @IsNotEmpty()
  @IsNumber()
  position: number;
}