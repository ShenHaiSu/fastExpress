import { Router } from 'express';
import { UserController } from '@/controllers/user.controller';
import { rbacMiddleware } from '@/middlewares/rbac.middleware';

const router = Router();

router.get('/', rbacMiddleware('user:list'), UserController.getAll);
router.get('/:id', rbacMiddleware('user:view'), UserController.getById);
router.put('/:id', rbacMiddleware('user:edit'), UserController.update);
router.delete('/:id', rbacMiddleware('user:delete'), UserController.delete);
router.post('/:id/roles', rbacMiddleware('user:role:assign'), UserController.assignRole);

export default router;
