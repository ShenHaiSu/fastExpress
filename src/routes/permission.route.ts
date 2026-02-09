import { Router } from 'express';
import { PermissionController } from '@/controllers/permission.controller';
import { authMiddleware } from '@/middlewares/auth.middleware';
import { rbacMiddleware } from '@/middlewares/rbac.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', rbacMiddleware('permission:list'), PermissionController.getAll);
router.post('/', rbacMiddleware('permission:create'), PermissionController.create);
router.delete('/:id', rbacMiddleware('permission:delete'), PermissionController.delete);

export default router;
