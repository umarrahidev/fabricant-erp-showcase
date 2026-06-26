import { Size } from "../models/associations.model.js";

export const seedSizes = async () => {
  try {
    const sizeExists = await Size.findOne();
    if (!sizeExists) {
      const sizes = [
        { name: "2x4" },
        { name: "4x8" },
        { name: "8x10" },
        { name: "10x15" },
      ];

      await Size.bulkCreate(sizes);
      console.log("✅ Default sizes seeded.");
    }
  } catch (error) {
    console.error("❌ Failed to seed sizes:", error);
  }
};
