import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required() { return !this.googleId; },
    select: false
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  authProvider: {
    type: String,
    enum: ["local", "google", "both"],
    default: "local"
  },
  profilePicture: {
    type: String,
    default: ""
  },
  resetPasswordTokenHash: {
    type: String,
    select: false
  },
  resetPasswordExpires: {
    type: Date,
    select: false
  }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
