import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const ConversationSchema = new Schema(
  {
    teacherId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    enrollmentId: { type: Schema.Types.ObjectId, ref: "Enrollment", required: true, unique: true },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

const MessageSchema = new Schema(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, maxlength: 4000 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

MessageSchema.index({ conversationId: 1, createdAt: 1 });

export type Conversation = InferSchemaType<typeof ConversationSchema>;
export type Message = InferSchemaType<typeof MessageSchema>;
export const ConversationModel: Model<Conversation> =
  models.Conversation || model<Conversation>("Conversation", ConversationSchema);
export const MessageModel: Model<Message> = models.Message || model<Message>("Message", MessageSchema);
