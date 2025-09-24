import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    min: 3,
    max: 30,
  },
  lastName: {
    type: String,
    required: true,
    min: 3,
    max: 30,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  passwoord: {
    type: String,
    required: true,
    min: 6,
    max: 20,
    unique: true,
  },
  role: {
    type: String,
    required: true,
    enum: ["user", "admin"],
    default: "user",
  },
  otp:{
    type: String,
    default: null,
  },
  otpExpiryTime:{
    type: Date,
    default: null,
  }
},{ timestamps: true });

const User = mongoose.model("User", userSchema)

export default User