/** Shared API and domain types — expand with OpenAPI-generated types later. */

export type Id = string;

export type OrderStatus =
  | "draft"
  | "pending_payment"
  | "paid"
  | "in_production"
  | "fulfilled"
  | "cancelled"
  | "refunded";

export type PipelineStage =
  | "PHOTO_QC"
  | "APPEARANCE_EXTRACTION"
  | "HERO_PREVIEW_GENERATION"
  | "HERO_SELECTION"
  | "BOOK_PREVIEW_GENERATION"
  | "PAYMENT_CONFIRMED"
  | "FINAL_RENDER"
  | "PDF_ASSEMBLY"
  | "PRINT_SUBMISSION"
  | "CUSTOMER_NOTIFICATION";
