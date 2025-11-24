import { IsNotEmpty, IsNumber } from "class-validator";
import { IsDifferent } from "src/sdk/common/decorators/match-fields.decorator";

export class CreateFieldCheckDto {
  @IsNotEmpty()
  @IsNumber()
  field_id: number;

  @IsNotEmpty()
  @IsNumber()
  @IsDifferent("field_id", {
    message: "field_id and map_field_id cannot be the same",
  })
  map_field_id: number;

  @IsNotEmpty()
  @IsNumber()
  container_id: number;
}

export class UpdateFieldCheckRelatedTypeDto {
  @IsNotEmpty()
  @IsNumber()
  field_id: number;

  @IsNotEmpty()
  related_type: string;
}