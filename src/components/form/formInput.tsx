import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldPathValue,
  type FieldValues,
} from "react-hook-form";

import { Input, type InputProps } from "@/components/ui/input";

interface FormInputProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>
  extends
    Omit<ControllerProps<TFieldValues, TName>, "render">,
    Omit<InputProps, "name" | "defaultValue"> {
  name: TName;
  defaultValue?: FieldPathValue<TFieldValues, TName>;
}

export function FormInput<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  name,
  defaultValue,
  control,
  disabled,
  rules,
  shouldUnregister,
  ...inputProps
}: FormInputProps<TFieldValues, TName>) {
  return (
    <Controller
      defaultValue={defaultValue}
      name={name}
      control={control}
      disabled={disabled}
      rules={rules}
      shouldUnregister={shouldUnregister}
      render={({ field }) => <Input {...inputProps} {...field} />}
    />
  );
}
