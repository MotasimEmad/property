import { ArrayMinSize, IsNotEmpty, IsNumber, ValidateNested, IsInt, IsArray, ArrayNotEmpty, IsOptional, ArrayUnique, Min } from "class-validator";
import { Type } from 'class-transformer';
import { FieldType } from "../../enum/common.enum";

export class CreateFieldDto {
  @IsNotEmpty()
  @IsNumber()
  container_id: number;

  @IsOptional()
  @IsNumber()
  field_type: FieldType;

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
export class CreateFieldGroupMapDto {
  @IsInt()
  @Type(() => Number)
  field_id: number;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  map_field_ids: number[];

  @IsInt()
  @Type(() => Number)
  container_id: number;

}


export class UpdateFieldPositionDto {
  @IsNotEmpty()
  @IsNumber()
  field_id: number;

  @IsNotEmpty()
  @IsNumber()
  position: number;
}

export class UpdateFieldDto {
  @IsOptional()
  @IsNumber()
  field_level: number;

  @IsOptional()
  @IsNumber()
  array_count: number;

  @IsOptional()
  @IsNumber()
  field_type: number;
}