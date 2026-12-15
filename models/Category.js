import mongoose from 'mongoose'

// ======================================================
// MODELO CATEGORY
// Una categoría agrupa productos (ej: "Remeras", "Zapatillas").
// Relación: UNA categoría tiene MUCHOS productos.
// OJO: la categoría NO guarda la lista de productos; la referencia
// vive del lado de Product (campo "category"). Para saber los productos
// de una categoría se hace: Product.find({ category: id })
// ======================================================
const categorySchema = new mongoose.Schema({
    // unique: no puede haber dos categorías con el mismo nombre
    // (Mongo crea un índice único; si se repite tira el error E11000 duplicate key)
    // trim: borra los espacios del principio y del final ("  Remeras " -> "Remeras")
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' }
}, { timestamps: true }) // agrega createdAt y updatedAt automáticamente

// El string 'Category' es el que se usa en el "ref" de Product: tiene que coincidir exacto
export const Category = mongoose.model('Category', categorySchema)
