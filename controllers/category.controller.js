import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";

// READ (todas) - GET /api/categories  (pública)
// El frontend la usa para armar el menú o los filtros del catálogo
export const getCategories = async (req, res) => {
    try {
        const categories = await Category.find()
        res.status(200).json({ message: "request ok!", categories })
    } catch (error) {
        res.status(500).json({ message: "Error al obtener las categorías", error: error.message })
    }
}

// READ (una) - GET /api/category/:id  (pública)
export const getCategoryById = async (req, res) => {
    try {
        // req.params.id -> el :id que viene en la URL
        const category = await Category.findById(req.params.id)

        // findById devuelve null si el id tiene formato válido pero no existe en la DB
        if (!category) {
            return res.status(404).json({ message: "Categoría no encontrada" })
        }

        res.status(200).json({ message: "request ok!", category })
    } catch (error) {
        // Si el id tiene formato inválido, Mongoose lanza un CastError -> 400
        res.status(400).json({ message: "Id inválido", error: error.message })
    }
}

// CREATE - POST /api/category
// body: { "name": "Remeras", "description": "Remeras de algodón" }
export const createCategory = async (req, res) => {
    try {
        // Tomamos solo los campos que permitimos (no hacemos Category.create(req.body))
        const { name, description } = req.body

        // Si el name está repetido, Mongo tira E11000 y caemos en el catch (400)
        const newCategory = await Category.create({ name, description })

        res.status(201).json({ message: "OK category Created", newCategory })
    } catch (error) {
        res.status(400).json({ message: "Error al crear la categoría", error: error.message })
    }
}

// UPDATE - PUT /api/category/:id
// body: { "name": "...", "description": "..." }
export const updateCategory = async (req, res) => {
    try {
        const { name, description } = req.body

        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            { name, description },
            // new: true -> devuelve la categoría YA actualizada (si no, devuelve la vieja)
            // runValidators: true -> aplica las reglas del schema también en el update
            { new: true, runValidators: true }
        )

        if (!updatedCategory) {
            return res.status(404).json({ message: "Categoría no encontrada" })
        }

        res.status(200).json({ message: "OK category Updated", updatedCategory })
    } catch (error) {
        res.status(400).json({ message: "Error al actualizar la categoría", error: error.message })
    }
}

// DELETE - DELETE /api/category/:id
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params

        // INTEGRIDAD REFERENCIAL: si hay productos en esta categoría, NO la dejamos borrar.
        // Si la borráramos, esos productos quedarían apuntando a una categoría que ya no
        // existe y populate('category') devolvería null.
        // exists() devuelve el _id del primer match o null; es más liviano que find()
        const hasProducts = await Product.exists({ category: id })
        if (hasProducts) {
            return res.status(400).json({ message: "No se puede eliminar: la categoría tiene productos" })
        }

        const deletedCategory = await Category.findByIdAndDelete(id)

        if (!deletedCategory) {
            return res.status(404).json({ message: "Categoría no encontrada" })
        }

        res.status(200).json({ message: "OK category Deleted", deletedCategory })
    } catch (error) {
        res.status(400).json({ message: "Error al eliminar la categoría", error: error.message })
    }
}
