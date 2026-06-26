import { Category } from "../models/associations.model.js";

export const seedCategories = async () => {
  try {
    const count = await Category.count();

    if (count === 0) {
      await Category.bulkCreate([
        { name: "Gates", description: "Gates are used for security and privacy" },
        { name: "Grills", description: "Grills are used for security and safety" },
        { name: "Stairs", description: "Stairs are used for access to different levels" },
        { name: "Railing", description: "Railings are used for safety and support" },
        { name: "Sheds", description: "Sheds are used for storage" },
      ]);
      console.log("✅ Categories seeded.");
    }
  } catch (error) {
    console.error("❌ Failed to seed categories:", error);
  }
};
