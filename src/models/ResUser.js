import { Schema, model, models } from "mongoose";

const resUserSchema = new Schema(
  {
    user_id: {
      type: Number,
      unique: true,
      trim: true,
    },
    login: {
      type: String,
      required: [true, "El correo es requerido"],
      unique: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Email es invalido",
      ],
    },
    password: {
      type: String,
      required: [true, "La contraseña es requerida"],
      trim: true,
    },
    fullname: {
      type: String,
      required: [true, "El nombre es requerido"],
      minLength: [3, "El nombre debe tener mas de 3 caracteres"],
      maxLength: [20, "El nombre no debe tener mas de 20 caracteres"],
    },
    taxpayer_check: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default models.ResUser || model("ResUser", resUserSchema);
