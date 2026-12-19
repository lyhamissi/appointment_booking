import bcrypt from 'bcryptjs';
import { AppDataSource } from '../config/data-source';
import { Admin } from '../entities/Admin';

export type AdminBootstrapResult = 'created' | 'exists' | 'skipped-no-env';

export const ensureDefaultAdmin = async (): Promise<AdminBootstrapResult> => {
  const repo = AppDataSource.getRepository(Admin);
  const existingCount = await repo.count();
  if (existingCount > 0) return 'exists';

  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return 'skipped-no-env';

  const passwordHash = await bcrypt.hash(password, 10);
  const admin = repo.create({
    email,
    passwordHash,
    name: process.env.ADMIN_NAME?.trim() || 'Administrator',
  });
  await repo.save(admin);
  return 'created';
};
