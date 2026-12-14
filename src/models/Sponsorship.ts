import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const SponsorshipSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    teacherId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    initiatedBy: { type: String, enum: ["business", "teacher", "admin"], required: true },
    status: { type: String, enum: ["pending", "active", "rejected", "ended"], default: "pending" },
  },
  { timestamps: true },
);

SponsorshipSchema.index({ businessId: 1, teacherId: 1, status: 1 });

export type Sponsorship = InferSchemaType<typeof SponsorshipSchema>;
export const SponsorshipModel: Model<Sponsorship> =
  models.Sponsorship || model<Sponsorship>("Sponsorship", SponsorshipSchema);
