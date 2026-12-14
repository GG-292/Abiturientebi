// Usage: node --env-file=.env.local scripts/seed-admin.mjs admin@example.com "StrongPass123" "Admin Name"
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const [email, password, name = "Admin"] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error("Usage: node --env-file=.env.local scripts/seed-admin.mjs <email> <password(min 8)> [name]");
  process.exit(1);
}
await mongoose.connect(process.env.MONGODB_URI);
const users = mongoose.connection.collection("users");
const now = new Date();
await users.updateOne(
  { email: email.toLowerCase() },
  {
    $set: { role: "admin", status: "active", name, passwordHash: await bcrypt.hash(password, 12), updatedAt: now },
    $setOnInsert: { email: email.toLowerCase(), locale: "ka", createdAt: now },
  },
  { upsert: true },
);
console.log(`Admin ready: ${email}`);
await mongoose.disconnect();
