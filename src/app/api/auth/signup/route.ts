import { connectDB } from "@/utils/mongoose";
import ResUser from "@/models/ResUser";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function POST(request: Request) {
  try {
    await connectDB();

    const { fullname, login, password, user_id } = await request.json();

    if (password < 6)
      return NextResponse.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 }
      );

    const userFound = await ResUser.findOne({ login });

    if (userFound)
      return NextResponse.json(
        {
          message: "Email already exists",
        },
        {
          status: 409,
        }
      );

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = new ResUser({
      fullname,
      login,
      password: hashedPassword,
      user_id,
    });

    const savedUser = await user.save();

    return NextResponse.json(
      {
        fullname,
        login,
        createdAt: savedUser.createdAt,
        updatedAt: savedUser.updatedAt,
        redirect: "/auth/validateCode",
      },
      { status: 201 }
    );
  } catch (error) {
    console.log("error");

    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        {
          message: error.message,
        },
        {
          status: 400,
        }
      );
    }
    return NextResponse.error();
  }
}
