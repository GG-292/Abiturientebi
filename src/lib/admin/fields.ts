/**
 * Admin field descriptors: plain data, shared by server code and client forms.
 * They are derived from the Mongoose schemas (see registry.ts), so new schema fields show up on their own.
 */

export type FieldKind =
  | "string" // one-line text
  | "text" // long text
  | "number"
  | "boolean"
  | "date"
  | "objectId"
  | "enum"
  | "list" // array of strings, edited as comma-separated text
  | "json"; // sub-documents, arrays of objects, mixed data

export type Field = {
  name: string;
  kind: FieldKind;
  required: boolean;
  readOnly: boolean;
  options?: string[]; // enum values
  ref?: string; // ObjectId target collection key, for links
};

/** Values as the form holds them: strings, plus booleans for checkboxes. Dates are ISO strings. */
export type FormValues = Record<string, string | boolean>;

/** Write-only password input that the users collection adds to its form. */
export const PASSWORD_FIELD = "password";
