import { CommentAuthorTitle } from "@/api/types";

/** Who signs the comment on a report card, chosen for each level in Settings > Result > Report Comment. */
export const COMMENT_AUTHOR_TITLES: Record<CommentAuthorTitle, string> = {
  PRINCIPAL: "Principal",
  HEAD_MASTER: "Head Master",
  HEAD_MISTRESS: "Head Mistress",
  HEAD_OF_SCHOOL: "Head of School",
  HEAD_TEACHER: "Head Teacher",
};

export const resultKeys = {
  addResultCalculation: ["addResultCalculation"] as const,
  addSubmission: [" addSubmission"] as const,
  addPrincipaleComment: ["addPrincipaleComment"] as const,
  getSubmissionDeadline: ["getSubmissionDeadline"] as const,
  updateSubmissionDeadline: ["updateSubmissionDeadline"] as const,
  getPrincipalComment: ["getPrincipalComment"] as const,
  getPrincipalCommentByLevel: ["getPrincipalCommentByLevel"] as const,
  deletetPrincipalComment: ["deletetPrincipalComment"] as const,
  getResultCalculation: ["getResultCalculation"] as const,
  updateResultCalculation: ["updateResultCalculation"] as const,
  updatePrincipalComment: ["updatePrincipalComment"] as const,
};
