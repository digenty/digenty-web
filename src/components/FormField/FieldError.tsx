import { FormikProps, getIn } from "formik";

/**
 * The message under a form field that has no built-in error slot (selects, date pickers).
 * `data-field-error` is what validateAndFocus() looks for when it moves the page to the first problem.
 */
export const FieldError = <T,>({ formik, name }: { formik: Pick<FormikProps<T>, "errors" | "touched">; name: keyof T & string }) => {
  const message = getIn(formik.errors, name);
  if (!getIn(formik.touched, name) || typeof message !== "string") return null;

  return (
    <p data-field-error role="alert" className="text-text-destructive text-xs font-light">
      {message}
    </p>
  );
};
