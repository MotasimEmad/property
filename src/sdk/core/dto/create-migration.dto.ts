import { IsNotEmpty, IsString, IsObject, IsBoolean } from "class-validator";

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
