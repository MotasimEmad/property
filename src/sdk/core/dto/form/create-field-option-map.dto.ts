import { IsNotEmpty, IsNumber } from "class-validator";

export class CreateFieldOptionMapDto {
  @IsNotEmpty()
  @IsNumber()
  field_id: number;

  @IsNotEmpty()
  @IsNumber()
  filter_id: number;

  @IsNotEmpty()
  @IsNumber()
  container_id: number;
}
