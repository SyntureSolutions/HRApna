import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
  {
    accountId: {
      type: String,
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    industry: {
      type: String,
    },
    contactPerson: {
      type: String,
    },
    email: {
      type: String,
    },
    phone: {
      type: String,
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    assignedSalesRep: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalesUser",
    },
  },
  { timestamps: true }
);

if (mongoose.models.Account) {
  delete mongoose.models.Account;
}

export default mongoose.models.Account || mongoose.model("Account", accountSchema);
