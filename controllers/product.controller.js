import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import { Category } from "../models/Category.js";

// READ (todos) - GET /api/products  (pública)
export const getProducts = async (req, res) => {
    try {
        // req.query -> lo que viene después del "?" (ej: /products?category=<id>)
        const { category } = req.query

        // Si viene ?category=... filtramos; si no, un objeto vacío (trae todo).
        // Así el MISMO endpoint sirve para listar todo o filtrar por categoría
        const filter = category ? { category } : {}

        // populate('owner', 'name email') -> reemplaza el ObjectId del owner por { _id, name, email }
        // populate('category', 'name')    -> lo mismo con la categoría
        const products = await Product.find(filter)
            .populate('owner', 'name email')
            .populate('category', 'name')
        res.status(200).json({ message: "request ok!", products })
    } catch (error) {
        res.status(500).json({ message: "Error al obtener los productos", error: error.message })
    }
}

// READ (uno) - GET /api/product/:id  (pública)
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('owner', 'name email')
            .populate('category', 'name')

        if (!product) {
            return res.status(404).json({ message: "Producto no encontrado" })
        }

        res.status(200).json({ message: "request ok!", product })
    } catch (error) {
        res.status(400).json({ message: "Id inválido", error: error.message })
    }
}

// CREATE - POST /api/product
export const createProduct = async (req, res) => {
    try {
        const { name, description, price, stock, image, owner, category } = req.body

        // ¿Quién es el dueño?
        // - Con verifyToken en la ruta -> sale del token (req.user.id). Es lo SEGURO.
        // - Sin verifyToken            -> sale del body ("owner"). Sirve para probar, pero
        //   cualquiera podría crear productos a nombre de otro.
        const ownerId = req.user ? req.user.id : owner

        // 1) Verificamos que el dueño exista
        const user = await User.findById(ownerId)
        if (!user) {
            return res.status(404).json({ message: "Usuario (owner) no encontrado" })
        }

        // 1b) Verificamos que la categoría exista.
        //     Mongoose solo chequea que el id tenga FORMA de ObjectId, no que exista en la
        //     colección: sin esto podríamos guardar un producto con una categoría fantasma
        const categoryFound = await Category.findById(category)
        if (!categoryFound) {
            return res.status(404).json({ message: "Categoría no encontrada" })
        }

        // 2) Creamos el producto con su dueño y su categoría
        const newProduct = await Product.create({ name, description, price, stock, image, category, owner: ownerId })

        // 3) Agregamos el _id del producto al array "products" del usuario
        //    $push -> agrega un elemento al array
        await User.findByIdAndUpdate(ownerId, { $push: { products: newProduct._id } })

        res.status(201).json({ message: "OK product Created", newProduct })
    } catch (error) {
        res.status(400).json({ message: "Error al crear el producto", error: error.message })
    }
}

// UPDATE - PUT /api/product/:id
export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)

        if (!product) {
            return res.status(404).json({ message: "Producto no encontrado" })
        }

        // Solo pisamos los campos que vinieron en el body (el owner NO se puede cambiar)
        const { name, description, price, stock, image, category } = req.body

        // Solo validamos la categoría si vino en el body.
        // (si category es undefined, Mongoose lo ignora en el update y no pisa el valor actual)
        if (category) {
            const categoryFound = await Category.findById(category)
            if (!categoryFound) {
                return res.status(404).json({ message: "Categoría no encontrada" })
            }
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { name, description, price, stock, image, category },
            { new: true, runValidators: true } // runValidators: aplica las reglas del schema (ej: price >= 0)
        )

        res.status(200).json({ message: "OK product Updated", updatedProduct })
    } catch (error) {
        res.status(400).json({ message: "Error al actualizar el producto", error: error.message })
    }
}

// DELETE - DELETE /api/product/:id
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)

        if (!product) {
            return res.status(404).json({ message: "Producto no encontrado" })
        }

        await Product.findByIdAndDelete(req.params.id)

        // Sacamos el _id del array "products" de su dueño
        //    $pull -> quita un elemento del array
        await User.findByIdAndUpdate(product.owner, { $pull: { products: product._id } })

        res.status(200).json({ message: "OK product Deleted", deletedProduct: product })
    } catch (error) {
        res.status(400).json({ message: "Error al eliminar el producto", error: error.message })
    }
}
