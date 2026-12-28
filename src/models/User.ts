import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const ROLES = ["student", "teacher", "business", "admin"] as const;
export type Role = (typeof ROLES)[number];
export const USER_STATUSES = ["pending", "active", "banned"] as const;

/** A Cloudinary image: delivery URL plus the id needed to replace or delete it. */
export const ImageSchema = new Schema({ url: { type: String, required: true }, publicId: { type: String, required: true } }, { _id: false });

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
    // Profile picture for students and teachers, logo for businesses.
    avatar: { type: ImageSchema, default: null },
  },
  { timestamps: true },
);

// Dev hot reload keeps the old compiled model, which silently drops new fields. Rebuild it.
if (process.env.NODE_ENV !== "production") delete models.User;

export type User = InferSchemaType<typeof UserSchema>;
export const UserModel: Model<User> = models.User || model<User>("User", UserSchema);
