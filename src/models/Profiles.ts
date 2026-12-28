import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const MAX_BUSINESS_IMAGES = 6;

const TeacherProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    bio: { type: String, default: "" },
    subjects: { type: [String], default: [], index: true },
    city: { type: String, default: "" },
    experienceYears: { type: Number, default: 0, min: 0 },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const StudentProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    grade: { type: String, default: "" }, // "1".."12" | "abiturient"
    school: { type: String, default: "" },
  },
  { timestamps: true },
);

const BusinessProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    companyName: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    website: { type: String, default: "" },
    // Photos of the place or products. Subdocument ids let one be removed.
    images: {
      type: [new Schema({ url: { type: String, required: true }, publicId: { type: String, required: true } })],
      default: [],
      validate: [(v: unknown[]) => v.length <= MAX_BUSINESS_IMAGES, "too_many_images"],
    },
  },
  { timestamps: true },
);

// Dev hot reload keeps the old compiled models, which silently drop new fields. Rebuild them.
if (process.env.NODE_ENV !== "production") {
  delete models.TeacherProfile;
  delete models.StudentProfile;
  delete models.BusinessProfile;
}

export type TeacherProfile = InferSchemaType<typeof TeacherProfileSchema>;
export type StudentProfile = InferSchemaType<typeof StudentProfileSchema>;
export type BusinessProfile = InferSchemaType<typeof BusinessProfileSchema>;

export const TeacherProfileModel: Model<TeacherProfile> =
  models.TeacherProfile || model<TeacherProfile>("TeacherProfile", TeacherProfileSchema);
export const StudentProfileModel: Model<StudentProfile> =
  models.StudentProfile || model<StudentProfile>("StudentProfile", StudentProfileSchema);
export const BusinessProfileModel: Model<BusinessProfile> =
  models.BusinessProfile || model<BusinessProfile>("BusinessProfile", BusinessProfileSchema);
