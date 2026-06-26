import { seedAdmin } from './admin.seeder.js';
import { seedCategories } from './category.seeder.js';
import { seedSizes } from './size.seeder.js';
import { seedRoles } from './role.seeder.js';

export const runSeeders = async () => {
  await seedRoles();
  await seedAdmin();
  await seedCategories();
  await seedSizes();
  console.log('✅ All default seeders executed');
};
