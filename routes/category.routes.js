import { Router } from 'express'
import { getCategories, getCategoryById, createCategory, updateCategory, deleteCategory } from '../controllers/category.controller.js'
import { verifyToken } from '../middlewares/auth.middleware.js'

const router = Router()

// Rutas PÚBLICAS (sin token): el frontend las necesita para armar el menú / filtros.
// Se montan bajo /api en app.js -> /api/categories y /api/category/:id
router.get('/categories', getCategories)
router.get('/category/:id', getCategoryById)

// 🔒 Rutas PROTEGIDAS: primero verifyToken (¿quién sos?) y recién después el controller.
// Más adelante, cuando veamos roles, se agrega isAdmin entre los dos:
//   router.post('/category', verifyToken, isAdmin, createCategory)
router.post('/category', verifyToken, /* isAdmin, */ createCategory)
router.put('/category/:id', verifyToken, /* isAdmin, */ updateCategory)
router.delete('/category/:id', verifyToken, /* isAdmin, */ deleteCategory)

export default router
