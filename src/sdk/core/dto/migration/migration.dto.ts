import {
  IsNotEmpty,
  IsString,
  IsBoolean,
  IsOptional,
} from "class-validator";
export class CreateMigrationDto {
  @IsNotEmpty()
  @IsString()
  field_name: string;
  @IsNotEmpty()
  @IsString()
  data_type: string;
  @IsNotEmpty()
  @IsBoolean()
  is_migrated: boolean;
  @IsNotEmpty()
  @IsString()
  table_name: string;
}

export class RunMigration {
  @IsOptional()
  @IsBoolean()
  categories?: boolean;
  @IsOptional()
  @IsBoolean()
  fields?: boolean;
  @IsOptional()
  @IsBoolean()
  attributes?: boolean;
  @IsOptional()
  @IsBoolean()
  forms?: boolean;
  @IsOptional()
  @IsBoolean()
  filters?: boolean;
  @IsOptional()
  @IsBoolean()
  display_rules?: boolean;
  @IsOptional()
  @IsBoolean()
  filter_category?: boolean;
  @IsOptional()
  @IsString()
  note?: string; // Optional note for version entry
}