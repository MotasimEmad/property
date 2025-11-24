import {
  IsNotEmpty,
  IsString,
  IsNumber
} from "class-validator";

export class AssignAttributeLicensePayload {
  @IsNotEmpty()
  @IsString()
  userId: string;

  @IsNotEmpty()
  @IsNumber()
  licensed_attribute_id: number;
}
