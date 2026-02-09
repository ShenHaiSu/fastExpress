import { Router } from 'express';
import { PermissionController } from '@/controllers/permission.controller';
import { rbacMiddleware } from '@/middlewares/rbac.middleware';

const router = Router();

router.get('/', rbacMiddleware('permission:list'), PermissionController.getAll);
router.post('/', rbacMiddleware('permission:create'), PermissionController.create);
router.delete('/:id', rbacMiddleware('permission:delete'), PermissionController.delete);

export default router;
