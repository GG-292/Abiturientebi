import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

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
  },
  { timestamps: true },
);

export type TeacherProfile = InferSchemaType<typeof TeacherProfileSchema>;
export type StudentProfile = InferSchemaType<typeof StudentProfileSchema>;
export type BusinessProfile = InferSchemaType<typeof BusinessProfileSchema>;

export const TeacherProfileModel: Model<TeacherProfile> =
  models.TeacherProfile || model<TeacherProfile>("TeacherProfile", TeacherProfileSchema);
export const StudentProfileModel: Model<StudentProfile> =
  models.StudentProfile || model<StudentProfile>("StudentProfile", StudentProfileSchema);
export const BusinessProfileModel: Model<BusinessProfile> =
  models.BusinessProfile || model<BusinessProfile>("BusinessProfile", BusinessProfileSchema);
