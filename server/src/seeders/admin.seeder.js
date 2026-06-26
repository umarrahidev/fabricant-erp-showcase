import bcrypt from "bcrypt";
import { User } from "../models/associations.model.js";

export const seedAdmin = async () => {
  try {
    const name = "Admin";
    const email = "admin@gmail.com";
    const password ="admin@2008";
    const phone_number ="1234567890";


    const adminExists = await User.findOne({ where: { role_id: 1 } });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash(password, 10);

      await User.create({
        shop_id: null,
        name: name,
        email: email,
        password: hashedPassword,
        role_id: 1,
        phone_number: phone_number,
        is_active: true,
      });
      console.log("✅ Admin configured.");
    }
  } catch (error) {
    console.error("❌ Failed to seed Admin:", error);
  }
};
