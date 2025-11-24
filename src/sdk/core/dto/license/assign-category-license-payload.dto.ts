import {
  IsNotEmpty,
  IsString,
  IsNumber
} from "class-validator";

export class AssignCategoryLicensePayload {
  @IsNotEmpty()
  @IsString()
  userId: string;

  @IsNotEmpty()
  @IsNumber()
  category_path_id: number;
}
