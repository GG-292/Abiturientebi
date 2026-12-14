import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const NOTIFICATION_TYPES = [
  "application_new",
  "application_decided",
  "message_new",
  "sponsorship_offer",
  "sponsorship_decided",
  "account_approved",
] as const;

const NotificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    payload: { type: Schema.Types.Mixed, default: {} },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

NotificationSchema.index({ userId: 1, readAt: 1, createdAt: -1 });

export type Notification = InferSchemaType<typeof NotificationSchema>;
export const NotificationModel: Model<Notification> =
  models.Notification || model<Notification>("Notification", NotificationSchema);
