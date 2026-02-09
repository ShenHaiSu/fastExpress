import { Router } from 'express';
import { UserController } from '@/controllers/user.controller';
import { authMiddleware } from '@/middlewares/auth.middleware';
import { rbacMiddleware } from '@/middlewares/rbac.middleware';

const router = Router();

// 所有用户接口都需要认证
router.use(authMiddleware);

router.get('/', rbacMiddleware('user:list'), UserController.getAll);
router.get('/:id', rbacMiddleware('user:view'), UserController.getById);
router.put('/:id', rbacMiddleware('user:edit'), UserController.update);
router.delete('/:id', rbacMiddleware('user:delete'), UserController.delete);
router.post('/:id/roles', rbacMiddleware('user:role:assign'), UserController.assignRole);

export default router;
