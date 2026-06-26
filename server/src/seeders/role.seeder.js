import { Role } from "../models/associations.model.js";

export const seedRoles = async () => {
  try {
    const roles = [{ name: "admin" }, { name: "staff" }];

    for (const role of roles) {
      await Role.findOrCreate({
        where: { name: role.name },
        defaults: role,
      });
    }

    console.log("✅ Roles seeded successfully");
  } catch (error) {
    console.error("❌ Error seeding roles:", error);
  }
};
