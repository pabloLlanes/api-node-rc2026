import { Router } from 'express'
import { getCategories, getCategoryById, createCategory, updateCategory, deleteCategory } from '../controllers/category.controller.js'
import { verifyToken, isAdmin } from '../middlewares/auth.middleware.js'

const router = Router()

// Rutas PÚBLICAS (sin token): el frontend las necesita para armar el menú / filtros.
// Se montan bajo /api en app.js -> /api/categories y /api/category/:id
router.get('/categories', getCategories)
router.get('/category/:id', getCategoryById)

// 🔒 Solo admin: primero verifyToken (¿quién sos?) y después isAdmin (¿tenés permiso?)
router.post('/category', verifyToken, isAdmin, createCategory)
router.put('/category/:id', verifyToken, isAdmin, updateCategory)
router.delete('/category/:id', verifyToken, isAdmin, deleteCategory)

export default router
