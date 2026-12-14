import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const EnrollmentSchema = new Schema(
  {
    classId: { type: Schema.Types.ObjectId, ref: "Class", required: true },
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    teacherId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

EnrollmentSchema.index({ classId: 1, studentId: 1 }, { unique: true });

export type Enrollment = InferSchemaType<typeof EnrollmentSchema>;
export const EnrollmentModel: Model<Enrollment> =
  models.Enrollment || model<Enrollment>("Enrollment", EnrollmentSchema);
