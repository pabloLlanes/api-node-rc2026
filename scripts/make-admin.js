// Convierte en admin a un usuario ya registrado.
// Uso: npm run make-admin -- admin@test.com
import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import { User } from '../models/User.js'

const email = process.argv[2]

if (!email) {
    console.log('Uso: npm run make-admin -- <email>')
    process.exit(1)
}

await connectDB()

const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { returnDocument: 'after' })

console.log(user
    ? `✅ ${user.email} ahora es admin. Volvé a loguearte para recibir un token nuevo`
    : `❌ No existe un usuario con el email ${email}. Registralo primero`)

await mongoose.disconnect()
process.exit(user ? 0 : 1)
