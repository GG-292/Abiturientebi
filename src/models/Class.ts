import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

import { WEEKDAYS } from "@/lib/catalog";
export { WEEKDAYS };

const SlotSchema = new Schema(
  {
    day: { type: String, enum: WEEKDAYS, required: true },
    start: { type: String, required: true }, // "18:00"
    end: { type: String, required: true }, // "19:30"
  },
  { _id: false },
);

const TopicSchema = new Schema({
  title: { type: String, required: true, trim: true },
  done: { type: Boolean, default: false },
});

const ClassSchema = new Schema(
  {
    teacherId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true },
    targetLevel: { type: String, required: true }, // "1".."12" | "abiturient"
    description: { type: String, default: "" },
    format: { type: String, enum: ["online", "offline"], required: true },
    city: { type: String, default: "" },
    address: { type: String, default: "" }, // visible to connected students only
    meetingInfo: { type: String, default: "" }, // visible to connected students only
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    slots: { type: [SlotSchema], default: [] },
    capacity: { type: Number, required: true, min: 1 },
    activeCount: { type: Number, default: 0, min: 0 },
    pricePerMonth: { type: Number, default: 0, min: 0 }, // 0 = free; display only
    topics: { type: [TopicSchema], default: [] },
    status: { type: String, enum: ["active", "hidden", "finished"], default: "active" },
  },
  { timestamps: true },
);

ClassSchema.index({ subject: 1, targetLevel: 1, format: 1, city: 1, status: 1 });
ClassSchema.index({ title: "text", description: "text" });

export type ClassDoc = InferSchemaType<typeof ClassSchema>;
export const ClassModel: Model<ClassDoc> = models.Class || model<ClassDoc>("Class", ClassSchema);
