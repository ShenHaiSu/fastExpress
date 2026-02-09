import { Router } from 'express';
import { RoleController } from '@/controllers/role.controller';
import { rbacMiddleware } from '@/middlewares/rbac.middleware';

const router = Router();

router.get('/', rbacMiddleware('role:list'), RoleController.getAll);
router.post('/', rbacMiddleware('role:create'), RoleController.create);
router.delete('/:id', rbacMiddleware('role:delete'), RoleController.delete);
router.get('/:id/permissions', rbacMiddleware('role:permission:list'), RoleController.getPermissions);
router.post('/:id/permissions', rbacMiddleware('role:permission:assign'), RoleController.assignPermission);

export default router;
