import "server-only";
import type { Model, Schema, SchemaType } from "mongoose";
import { UserModel } from "@/models/User";
import { BusinessProfileModel, StudentProfileModel, TeacherProfileModel } from "@/models/Profiles";
import { ClassModel } from "@/models/Class";
import { ApplicationModel } from "@/models/Application";
import { EnrollmentModel } from "@/models/Enrollment";
import { SponsorshipModel } from "@/models/Sponsorship";
import { ReviewModel } from "@/models/Review";
import { ConversationModel, MessageModel } from "@/models/Chat";
import { NotificationModel } from "@/models/Notification";
import type { Field, FieldKind } from "./fields";

type Config = {
  key: string; // URL segment and message key
  model: () => Model<any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- one registry for every model
  columns: string[]; // shown in the table, in this order
  search: string[]; // free-text search looks in these
  title: string; // field that names a document in links and headings
  longText?: string[]; // edited in a textarea
};

// Models are read through functions: in dev, hot reload rebuilds them.
const CONFIGS: Config[] = [
  { key: "users", model: () => UserModel, columns: ["name", "email", "role", "status", "createdAt"], search: ["name", "email"], title: "name" },
  { key: "teacher-profiles", model: () => TeacherProfileModel, columns: ["userId", "city", "subjects", "experienceYears", "ratingAvg"], search: ["bio", "city"], title: "userId", longText: ["bio"] },
  { key: "student-profiles", model: () => StudentProfileModel, columns: ["userId", "grade", "school", "createdAt"], search: ["school", "grade"], title: "userId" },
  { key: "business-profiles", model: () => BusinessProfileModel, columns: ["userId", "companyName", "website", "createdAt"], search: ["companyName", "description", "website"], title: "companyName", longText: ["description"] },
  { key: "classes", model: () => ClassModel, columns: ["title", "teacherId", "subject", "format", "status", "activeCount", "capacity", "startDate"], search: ["title", "description", "city", "subject"], title: "title", longText: ["description", "meetingInfo"] },
  { key: "applications", model: () => ApplicationModel, columns: ["classId", "studentId", "teacherId", "status", "createdAt"], search: ["message", "schoolSnapshot"], title: "_id", longText: ["message"] },
  { key: "enrollments", model: () => EnrollmentModel, columns: ["classId", "studentId", "teacherId", "createdAt"], search: [], title: "_id" },
  { key: "sponsorships", model: () => SponsorshipModel, columns: ["businessId", "teacherId", "initiatedBy", "status", "createdAt"], search: [], title: "_id" },
  { key: "reviews", model: () => ReviewModel, columns: ["teacherId", "studentId", "rating", "comment", "createdAt"], search: ["comment"], title: "_id", longText: ["comment"] },
  { key: "conversations", model: () => ConversationModel, columns: ["teacherId", "studentId", "lastMessageAt", "createdAt"], search: [], title: "_id" },
  { key: "messages", model: () => MessageModel, columns: ["conversationId", "senderId", "text", "readAt", "createdAt"], search: ["text"], title: "_id", longText: ["text"] },
  { key: "notifications", model: () => NotificationModel, columns: ["userId", "type", "readAt", "createdAt"], search: [], title: "_id" },
];

export const COLLECTION_KEYS = CONFIGS.map((c) => c.key);

// Never shown or edited, in any collection.
const HIDDEN = new Set(["__v", "passwordHash"]);
const READ_ONLY = new Set(["_id", "createdAt", "updatedAt"]);

/** Mongoose model name -> admin collection key, for links between documents. */
const REF_TO_KEY: Record<string, string> = {
  User: "users",
  Class: "classes",
  Enrollment: "enrollments",
  Conversation: "conversations",
};

type Path = SchemaType & {
  enumValues?: string[];
  embeddedSchemaType?: { instance: string };
  $isMongooseDocumentArray?: boolean;
  isRequired?: boolean;
};

function kindOf(path: Path, config: Config): FieldKind {
  switch (path.instance) {
    case "String":
      if (path.enumValues?.length) return "enum";
      return config.longText?.includes(path.path) ? "text" : "string";
    case "Number":
      return "number";
    case "Boolean":
      return "boolean";
    case "Date":
      return "date";
    case "ObjectId":
      return "objectId";
    case "Array":
      return !path.$isMongooseDocumentArray && path.embeddedSchemaType?.instance === "String" ? "list" : "json";
    default:
      return "json"; // Embedded, Mixed, Map, Buffer
  }
}

function fieldsOf(schema: Schema, config: Config): Field[] {
  const fields: Field[] = [];
  for (const [name, raw] of Object.entries(schema.paths)) {
    const path = raw as Path;
    if (HIDDEN.has(name)) continue;
    const kind = kindOf(path, config);
    const ref = path.options?.ref;
    fields.push({
      name,
      kind,
      // A function means "required unless ...": checked by Mongoose on save, so not forced in the form.
      required: typeof path.options?.required === "function" ? false : !!path.isRequired,
      readOnly: READ_ONLY.has(name),
      ...(kind === "enum" ? { options: [...path.enumValues!] } : {}),
      ...(typeof ref === "string" && REF_TO_KEY[ref] ? { ref: REF_TO_KEY[ref] } : {}),
    });
  }
  // _id first, timestamps last, the rest in schema order.
  const rank = (f: Field) => (f.name === "_id" ? 0 : f.name === "createdAt" || f.name === "updatedAt" ? 2 : 1);
  return fields.sort((a, b) => rank(a) - rank(b));
}

export type Collection = Config & { fields: Field[]; hasTimestamps: boolean };

export function getCollection(key: string): Collection | null {
  const config = CONFIGS.find((c) => c.key === key);
  if (!config) return null;
  const schema = config.model().schema;
  return { ...config, fields: fieldsOf(schema, config), hasTimestamps: !!schema.path("createdAt") };
}

export const allCollections = () => CONFIGS.map((c) => getCollection(c.key)!);
