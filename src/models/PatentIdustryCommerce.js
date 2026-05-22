import { Schema, model, models } from "mongoose";

const patentIdustryCommerceSchema = new Schema(
  {
    patent_id: {
      type: Number,
      required: [true, "El ID de la patente es requerido"],
      unique: true,
    },
    taxpayer_id: {
      type: Number,
      required: [true, "El ID del contribuyente es requerido"],
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, "El código es requerido"],
      unique: true,
      trim: true,
    },
    patent_number: {
      type: String,
      required: [true, "El numero de la patente es requerido"],
      unique: true,
      trim: true,
    },
    type_patent: {
      type: String,
      required: [true, "El tipo de patente es requerido"],
      trim: true,
    },
    last_payment: {
      type: Date,
      required: [true, "La fecha del ultimo pago es requerida"],
    },
    state: {
      type: String,
      required: [true, "El estado de la patente es requerido"],
      trim: true,
    },
    is_foreign: {
      type: Boolean,
      required: true,
      default: false,
    },
    is_request: {
      type: Boolean,
      required: true,
      default: false,
    },
    is_request_foreign: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default models.PatentIdustryCommerce ||
  model("PatentIdustryCommerce", patentIdustryCommerceSchema);
