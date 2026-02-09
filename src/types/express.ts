import { JwtPayload } from '@/interfaces/auth';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      permissions?: string[];
    }
  }
}
