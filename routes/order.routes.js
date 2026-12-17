import { Router } from 'express'
import { getOrders, getMyOrders, getOrderById, createOrder, updateOrder, deleteOrder } from '../controllers/order.controller.js'
import { verifyToken, isAdmin } from '../middlewares/auth.middleware.js'

const router = Router()

// Cliente logueado: comprar y ver sus órdenes
router.post('/order', verifyToken, createOrder)
router.get('/my-orders', verifyToken, getMyOrders)

// El dueño de la orden o un admin (lo controla el controller)
router.get('/order/:id', verifyToken, getOrderById)

// 🔒 Solo admin: gestión de todas las órdenes
router.get('/orders', verifyToken, isAdmin, getOrders)
router.put('/order/:id', verifyToken, isAdmin, updateOrder)
router.delete('/order/:id', verifyToken, isAdmin, deleteOrder)

export default router
