import { IsNotEmpty, IsNumber, IsArray } from "class-validator";

export class CreateOptionDto {
  @IsNotEmpty()
  @IsNumber()
  filter_id: number;

  @IsNotEmpty()
  @IsArray()
  options: Options[];
}