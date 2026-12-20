import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: [true, "Property reference is required"],
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      maxlength: 25,
    },
    enquiryType: {
      type: String,
      required: true,
      enum: ["Buying", "Renting", "Leasing", "Investment", "Site Visit"],
    },
    message: {
      type: String,
      required: [true, "Enquiry message is required"],
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ["New", "Contacted", "Closed"],
      default: "New",
    },
  },
  {
    timestamps: true,
  },
);
enquirySchema.index({ property: 1, createdAt: -1 })
enquirySchema.index({ status: 1, createdAt: -1 })
enquirySchema.index({ email: 1 })

const Enquiry = mongoose.model('Enquiry', enquirySchema)

export default Enquiry
