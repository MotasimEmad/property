import {
  IsNotEmpty,
  IsString,
  IsObject,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsNumber,
  Min,
} from "class-validator";
import { FormInput, FormInputType } from "../../enum/attribute-type.enum";

export class ContainerProperties {
  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  min?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  max?: number;

  @IsOptional()
  @IsString()
  placeholder?: string;

  @IsOptional()
  @IsString()
  endpoint?: string;

  @IsOptional()
  @IsObject()
  custom?: Record<string, any>;
}

export class CreateAttributeDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  label: string;

  @IsNotEmpty()
  type: FormInput;
  
  @IsNotEmpty()
  @IsObject()
  properties: ContainerProperties;
}
