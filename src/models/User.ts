import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const ROLES = ["student", "teacher", "business", "admin"] as const;
export type Role = (typeof ROLES)[number];
export const USER_STATUSES = ["pending", "active", "banned"] as const;

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Google-only accounts have no password.
    passwordHash: { type: String, required: function (this: { googleId?: string | null }) { return !this.googleId; }, select: false },
    googleId: { type: String, unique: true, sparse: true },
    role: { type: String, enum: ROLES, required: true },
    status: { type: String, enum: USER_STATUSES, default: "active" },
    name: { type: String, required: true, trim: true },
    locale: { type: String, enum: ["ka", "en"], default: "ka" },
  },
  { timestamps: true },
);

export type User = InferSchemaType<typeof UserSchema>;
export const UserModel: Model<User> = models.User || model<User>("User", UserSchema);
