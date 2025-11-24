import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsBoolean,
  ValidateIf,
} from "class-validator";
import {
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from "class-validator";

@ValidatorConstraint({ name: "containerValidation", async: false })
export class ContainerRuleValidator implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    const dto = args.object as CreateContainerDto;

    if (dto.is_parent === true && dto.parent_id !== undefined) {
      return false;
    }
    if (dto.is_parent === false && dto.parent_id === undefined) {
      return false;
    }

    if (dto.parent_id !== undefined && dto.category_path_id !== undefined) {
      return false;
    }

    if (dto.parent_id === undefined && dto.category_path_id === undefined) {
      return false;
    }

    return true;
  }

  defaultMessage(args: ValidationArguments) {
    const dto = args.object as CreateContainerDto;

    if (dto.is_parent === true && dto.parent_id !== undefined) {
      return "If is_parent is true, parent_id should not be provided";
    }

    if (dto.is_parent === false && dto.parent_id === undefined) {
      return "If is_parent is false, parent_id must be provided";
    }

    if (dto.parent_id !== undefined && dto.category_path_id !== undefined) {
      return "If parent_id is provided, category_path_id should not be provided";
    }

    if (dto.parent_id === undefined && dto.category_path_id === undefined) {
      return "If parent_id is not provided, category_path_id must be provided";
    }

    return "Invalid container configuration";
  }
}

export class CreateContainerDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  label: string;

  @IsNotEmpty()
  @IsBoolean()
  is_parent: boolean;

  @IsNotEmpty()
  @IsNumber()
  position: number;

  @ValidateIf((o) => o.is_parent === false || o.is_parent === undefined)
  @IsNumber()
  parent_id?: number;

  @ValidateIf((o) => o.parent_id === undefined)
  @IsNumber()
  category_path_id?: number;

  @Validate(ContainerRuleValidator)
  validationCheck: any;
}

export class UpdateContainerPositionDto {
  @IsNotEmpty()
  @IsNumber()
  container_id: number;

  @IsNotEmpty()
  @IsNumber()
  position: number;
}
