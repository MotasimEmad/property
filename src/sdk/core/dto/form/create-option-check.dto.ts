import {ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber} from "class-validator";

export class CreateOptionCheckDto {
  @IsNotEmpty()
  @IsNumber()
  field_id: number;

  @IsNotEmpty()
  @IsNumber()
  check_field_id: number;

  @IsArray()
  @ArrayNotEmpty()
  option_id: number[];

  @IsNotEmpty()
  @IsNumber()
  container_id: number;
}
