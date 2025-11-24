import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";

export class CreateFilterDisplayRuleDto {
  @IsNotEmpty()
  @IsNumber()
  category_path_id: number;

  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1, { message: "At least one attribute is required." })
  @ValidateNested({ each: true })
  @Type(() => displayRuleDto)
  attributes: displayRuleDto[];
}

export class displayRuleDto {
  @IsNotEmpty()
  @IsNumber()
  filter_id: number;

  @IsNotEmpty()
  @IsNumber()
  position: number;

  @IsNotEmpty()
  @IsBoolean()
  is_main: boolean;
}
export class filterDisplayRuleDto {
  @IsNotEmpty()
  @IsNumber()
  filter_id: number;

  @IsNotEmpty()
  @IsNumber()
  position?: number;

  @IsNotEmpty()
  @IsNumber()
  category_path_id: number;

  @IsNotEmpty()
  @IsBoolean()
  is_main: boolean;
}

export class CloneFiterDispalyRuleDto {
  @IsNotEmpty()
  @IsNumber()
  source_category_id: number;
  @IsNotEmpty()
  @IsNumber()
  target_category_id: number;
}
