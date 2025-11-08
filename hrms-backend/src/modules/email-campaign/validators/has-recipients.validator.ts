import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';

@ValidatorConstraint({ name: 'hasRecipients' })
export class HasRecipientsConstraint implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    const obj = args.object as any;
    const hasTo = Array.isArray(obj.to) && obj.to.length > 0;
    const hasRecipients = Array.isArray(obj.recipients) && obj.recipients.length > 0;
    return hasTo || hasRecipients;
  }

  defaultMessage(args: ValidationArguments) {
    return 'Either to or recipients array must be provided with at least one recipient';
  }
}

export function HasRecipients(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: HasRecipientsConstraint,
    });
  };
}