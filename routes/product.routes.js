import { Router } from 'express'
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/product.controller.js'
import { verifyToken, isAdmin } from '../middlewares/auth.middleware.js'

const router = Router()

router.get('/products', getProducts)

router.get('/product/:id', getProductById)

// 🔒 Solo admin: primero verifyToken (¿quién sos?) y después isAdmin (¿tenés permiso?)
router.post('/product', verifyToken, isAdmin, createProduct)
router.put('/product/:id', verifyToken, isAdmin, updateProduct)
router.delete('/product/:id', verifyToken, isAdmin, deleteProduct)

export default router
