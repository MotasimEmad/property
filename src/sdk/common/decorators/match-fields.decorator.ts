import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from "class-validator";

@ValidatorConstraint({ name: "isDifferent", async: false })
export class IsDifferentConstraint implements ValidatorConstraintInterface {
  validate(value: any, args: any) {
    const [relatedPropertyName] = args.constraints;
    const relatedValue = (args.object as any)[relatedPropertyName];
    return value !== relatedValue;
  }

  defaultMessage(args: any) {
    return `${args.property} and ${args.constraints[0]} cannot be the same`;
  }
}

export function IsDifferent(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [property],
      validator: IsDifferentConstraint,
    });
  };
}
