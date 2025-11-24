import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from "class-validator";
import { FocusType, ShowType } from "../../enum/filter-type.enum";

export class CreateFilterDto {
  @IsOptional()
  @IsString()
  query_param: string;

  @IsNotEmpty()
  @IsEnum(FocusType)
  focus_type: FocusType;

  @IsOptional()
  @IsNumber()
  level: number;

  @IsOptional()
  @IsString()
  category_level_string: string;

  @IsOptional()
  @IsNumber()
  category_id?: number;

  @IsNotEmpty()
  @IsObject()
  configuration: Record<
    string,
    {
      label: string;
      show_type: ShowType;
      as_query?: boolean;
      properties?: Record<string, any>;
    }
  >;

  @IsOptional()
  @IsBoolean()
  is_visible?: boolean;
}

export class CreateFilterMapDto {
  @IsNotEmpty()
  @IsNumber()
  map_filter_id?: number;

  @IsNotEmpty()
  @IsNumber()
  filter_id?: number;

  @IsOptional()
  @IsNumber()
  option_id?: number;
}