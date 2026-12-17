import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // Rol para la AUTORIZACIÓN. Todos nacen como "customer".
    // El admin se asigna a mano (npm run make-admin), nunca desde el body
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' }
    // Relación: un usuario tiene MUCHAS órdenes.
    // No hace falta guardarlas acá: cada orden ya guarda su "user" (ver Order.js).
    // Para traerlas: Order.find({ user: id })
});

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return

    const salt = await bcrypt.genSalt(10)

    this.password = await bcrypt.hash(this.password, salt)
})

export const User = mongoose.model('User', userSchema);