import { Router } from 'express'
import { getUserById, getUsers, createUser, updateUser, deleteUser } from '../controllers/user.controller.js';
import { verifyToken, isAdmin, isSelfOrAdmin } from '../middlewares/auth.middleware.js';

const router = Router()

router.get('/users', verifyToken, isAdmin, getUsers)
router.post('/user', verifyToken, isAdmin, createUser) // el registro público es /auth/register

// El propio usuario o un admin
router.get('/user/:id', verifyToken, isSelfOrAdmin, getUserById)
router.put('/user/:id', verifyToken, isSelfOrAdmin, updateUser)
router.delete('/user/:id', verifyToken, isSelfOrAdmin, deleteUser)

export default router
