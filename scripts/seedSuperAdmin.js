require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../src/models/user");

async function seedSuperAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const existing = await User.findOne({
      email: "admin@todoapp.com",
    });

    if (existing) {
      console.log("✅ Super Admin already exists.");
      process.exit();
    }

    const hashedPassword = await bcrypt.hash("admin123", 10);

    await User.create({
      name: "Super Admin",
      email: "admin@todoapp.com",
      password: hashedPassword,
      role: "superadmin",
    });

    console.log("🎉 Super Admin created!");
    process.exit();

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedSuperAdmin();