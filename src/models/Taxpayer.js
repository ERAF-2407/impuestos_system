import { Schema, model, models } from "mongoose";

// interface ITaxpayer {
//   name: string;
//   taxpayer_id: number;
//   user_id: number;
//   rif: string;
//   state: string;
//   municipality: string;
//   parish: string;
//   sector: string;
//   local_phone: string;
//   cellphone: string;
//   profile: boolean;
// }

const TaxpayerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    taxpayer_id: {
      type: Number,
      required: true,
      unique: true,
    },
    user_id: {
      type: Number,
      required: true,
      unique: true,
    },
    rif: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    municipality: {
      type: String,
      required: true,
      trim: true,
    },
    parish: {
      type: String,
      required: true,
      trim: true,
    },
    sector: {
      type: String,
      required: true,
      trim: true,
    },
    local_phone: {
      type: String,
      required: true,
      trim: true,
    },
    cellphone: {
      type: String,
      required: true,
      trim: true,
    },
    profile: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default models.Taxpayer || model("Taxpayer", TaxpayerSchema);
