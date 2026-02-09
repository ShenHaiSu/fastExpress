import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '@/config/env';
import { UserModel, UserEntity } from '@/models/user.model';
import { AppError } from '@/middlewares/error-handler';
import { JwtPayload } from '@/interfaces/auth';

export class AuthService {
  public static async register(data: any): Promise<number> {
    const existingUser = await UserModel.findByUsername(data.username);
    if (existingUser) {
      throw new AppError('用户名已存在', 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    return await UserModel.create({
      ...data,
      password: hashedPassword,
    });
  }

  public static async login(data: any): Promise<{ token: string; user: Partial<UserEntity> }> {
    const user = await UserModel.findByUsername(data.username);
    if (!user || !user.password) {
      throw new AppError('用户名或密码错误', 401);
    }

    if (!user.is_active) {
      throw new AppError('账户已被禁用', 403);
    }

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) {
      throw new AppError('用户名或密码错误', 401);
    }

    const payload: JwtPayload = {
      userId: user.id.toString(),
      username: user.username,
    };

    const token = jwt.sign(payload, config.JWT.SECRET, {
      expiresIn: config.JWT.EXPIRES_IN as any,
    });

    const { password, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }
}
