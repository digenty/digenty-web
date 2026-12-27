import { FormikProps, setNestedObjectValues } from "formik";
import type { FormikTouched } from "formik";

const PHONE_CONFLICT_PATTERN = /phone number.*already exists/i;

/**
 * Points a duplicate-phone-number 409 at the phoneNumber field instead of only toasting it.
 * Returns true if it recognized and applied a field-level error.
 */
export const applyConflictFieldError = (error: unknown, setFieldError: (field: string, message: string) => void): boolean => {
  const message = (error as { message?: string } | null)?.message;
  if (!message || !PHONE_CONFLICT_PATTERN.test(message)) return false;
  setFieldError("phoneNumber", message);
  return true;
};

/** Scrolls to the first visible element marked `data-field-error` (steps and mobile copies of a field can be hidden) and focuses its field. */
export const scrollToFirstError = () => {
  // Wait for React to render the messages first.
  setTimeout(() => {
    const first = [...document.querySelectorAll<HTMLElement>("[data-field-error]")].find(el => el.offsetParent !== null);
    if (!first) return;
    first.scrollIntoView({ behavior: "smooth", block: "center" });
    first.parentElement?.querySelector<HTMLElement>("input, textarea, button[role='combobox']")?.focus({ preventScroll: true });
  }, 50);
};

/** Marks every invalid field at once and moves to the first one. Resolves to the invalid field names, empty when the form can be sent. */
export const validateAndFocus = async <T extends object>(formik: FormikProps<T>): Promise<string[]> => {
  const errors = await formik.validateForm();
  const invalid = Object.keys(errors);
  if (invalid.length > 0) {
    await formik.setTouched(setNestedObjectValues<FormikTouched<T>>(errors, true), false);
    scrollToFirstError();
  }
  return invalid;
};
