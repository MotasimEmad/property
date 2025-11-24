import {
  IsNotEmpty,
  IsString,
  IsNumber
} from "class-validator";

export class AddAttributeLicensePayload {
  @IsNotEmpty()
  @IsString()
  label: string;

  @IsNotEmpty()
  @IsNumber()
  attribute_id: number;
}
