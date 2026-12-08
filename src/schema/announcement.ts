import * as yup from "yup";

export const ANNOUNCEMENT_TITLE_MAX = 255;
export const ANNOUNCEMENT_BODY_MAX = 10000;

export const announcementSchema = yup.object().shape({
  title: yup.string().trim().max(ANNOUNCEMENT_TITLE_MAX, `Title can be at most ${ANNOUNCEMENT_TITLE_MAX} characters!`).required("Title is required!"),
  body: yup
    .string()
    .trim()
    .max(ANNOUNCEMENT_BODY_MAX, `Message can be at most ${ANNOUNCEMENT_BODY_MAX.toLocaleString()} characters!`)
    .required("Message is required!"),
  audience: yup.string().required("Audience is required!"),
  branchId: yup.number().nullable(),
  classIds: yup.array().of(yup.number()),
  armIds: yup.array().of(yup.number()),
  scheduledAt: yup.string(),
});
