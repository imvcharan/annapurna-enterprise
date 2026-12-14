export type FormState = {
  error?: string;
  success?: string;
  savedId?: string;
  savedName?: string;
  deletedId?: string;
  deletingId?: string;
  savedSlug?: string;
  submissionKey?: string;
  savedMode?: "draft" | "published";
};
