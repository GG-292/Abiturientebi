import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const APPLICATION_STATUSES = ["pending", "approved", "rejected", "waitlisted"] as const;

const ApplicationSchema = new Schema(
  {
    classId: { type: Schema.Types.ObjectId, ref: "Class", required: true },
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    teacherId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    message: { type: String, default: "", maxlength: 2000 },
    gradeSnapshot: { type: String, default: "" },
    schoolSnapshot: { type: String, default: "" },
    status: { type: String, enum: APPLICATION_STATUSES, default: "pending" },
  },
  { timestamps: true },
);

ApplicationSchema.index({ classId: 1, status: 1 });
ApplicationSchema.index({ classId: 1, studentId: 1 }, { unique: true });

export type Application = InferSchemaType<typeof ApplicationSchema>;
export const ApplicationModel: Model<Application> =
  models.Application || model<Application>("Application", ApplicationSchema);
