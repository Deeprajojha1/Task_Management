import mongoose from "mongoose";
import validator from "validator";

const ROLES = ["ADMIN", "EMPLOYEE"];
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,64}$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name must be at most 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        // Email format validation avoids invalid identities entering DB.
        validator: (value) => validator.isEmail(value),
        message: "Please provide a valid email",
      },
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
      validate: {
        // Strong password policy reduces account takeover risk.
        validator: (value) => PASSWORD_REGEX.test(value),
        message:
          "Password must include upper, lower, number, and special character",
      },
    },
    role: {
      type: String,
      enum: ROLES,
      default: "EMPLOYEE",
    },
  },
  {
    // Auto timestamps support auditability without manual date fields.
    timestamps: true,
  }
);

export default mongoose.model("User", userSchema);
