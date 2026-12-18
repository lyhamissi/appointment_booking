import bcrypt from 'bcryptjs';
import { AppDataSource } from '../config/data-source';
import { Admin } from '../entities/Admin';

const DEFAULT_EMAIL = process.env.ADMIN_EMAIL || 'appointment@gmail.com';
const DEFAULT_PASSWORD = process.env.ADMIN_PASSWORD || 'BookEase@006';
const DEFAULT_NAME = process.env.ADMIN_NAME || 'Administrator';

export type AdminBootstrapResult = 'created' | 'exists' | 'skipped-no-env';

export const ensureDefaultAdmin = async (): Promise<AdminBootstrapResult> => {
  const repo = AppDataSource.getRepository(Admin);
  const existingCount = await repo.count();
  if (existingCount > 0) {
    const byEmail = await repo.findOne({ where: { email: DEFAULT_EMAIL.toLowerCase().trim() } });
    if (byEmail) return 'exists';
    return 'exists';
  }

  const email = DEFAULT_EMAIL.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  const admin = repo.create({ email, passwordHash, name: DEFAULT_NAME });
  await repo.save(admin);
  return 'created';
};
