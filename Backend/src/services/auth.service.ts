import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { AppDataSource } from '../config/data-source';
import { Admin } from '../entities/Admin';
import { AppError } from '../utils/api';

const secret = () => {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error('JWT_SECRET must be configured');
  return value;
};

export const authService = {
  async login(email: string, password: string) {
    const admin = await AppDataSource.getRepository(Admin).findOne({ where: { email } });
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      throw new AppError(401, 'Invalid email or password');
    }
    const options: SignOptions = { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'] };
    const token = jwt.sign({ sub: admin.id, email: admin.email, role: 'ADMIN' }, secret(), options);
    return { token, admin: { id: admin.id, name: admin.name, email: admin.email } };
  },
  verify(token: string) {
    try {
      return jwt.verify(token, secret()) as { sub: string; email: string; role: string };
    } catch {
      throw new AppError(401, 'Invalid or expired token');
    }
  },
};
