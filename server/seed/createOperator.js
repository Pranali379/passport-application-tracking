const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

async function createOperator() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.OPERATOR_EMAIL?.toLowerCase().trim();
    const password = process.env.OPERATOR_PASSWORD;
    const name = process.env.OPERATOR_NAME || "Demo Operator";

    if (!email || !password) {
      throw new Error(
        "Please configure OPERATOR_EMAIL and OPERATOR_PASSWORD in server/.env"
      );
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("An account with this email already exists.");
      console.log("Use a different email for the demo operator.");
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await User.create({
      name,
      email,
      passwordHash,
      role: "operator",
    });

    console.log("Operator account created successfully.");
    console.log(`Email: ${email}`);
    console.log("Role: operator");
  } catch (error) {
    console.error("Operator creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createOperator();