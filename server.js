const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Atlas connected'))
    .catch(err => console.error('MongoDB connection error:', err));

// Schema and Model
const productSchema = new mongoose.Schema({
    pdtid: { type: String, unique: true, required: true },

    name: String,
    category: { type: String, default: 'Grocery' },
    unitprice: { type: Number, required: true },
    quantity: { type: Number, required: true },
    location: String
});
const Product = mongoose.model('Product', productSchema);

// Routes
app.get('/products', async (req, res) => {
    try {
        // Get the page query parameter from the request (default to page 1)
        const page = parseInt(req.query.page) || 1;
        const limit = 10;  // Number of items per page
        const skip = (page - 1) * limit;  // Skip products based on the current page

     // Get the products with pagination
    const products = await Product.find().skip(skip).limit(limit);
    // Get the total number of products in the database
    const totalProducts = await Product.countDocuments();
    const totalPages = Math.ceil(totalProducts / limit);  // Calculate total pages

    // Return paginated data
        res.json({
            products,
            totalPages,
            currentPage: page,
            totalProducts
        });
    } catch (err) {
        console.error('Error fetching products:', err);
        res.status(500).json({ error: 'Server error' });
    }
    });



//for getting  single pdt
app.get('/products/:id', async (req, res) => {
    try {
        const product = await Product.findOne({ pdtid: req.params.id });
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});



// app.post('/products', async (req, res) => {
//     const newProduct = new Product(req.body);
//     await newProduct.save();
//     res.json(newProduct);
// });
app.post('/products', async (req, res) => {
    try {
        const { pdtid, unitprice, quantity } = req.body;
        if (!pdtid || !unitprice || !quantity) {
            return res.status(400).json({ error: 'pdtid, unitprice, and quantity are required.' });
        }

           // Check for duplicate Product ID
           const existingProduct = await Product.findOne({ pdtid });
           if (existingProduct) {
               return res.status(400).json({ error: 'Product ID already exists' });
           }
   
        const newProduct = new Product(req.body);
        await newProduct.save();
        res.json(newProduct);
    } catch (err) {
        // console.error('Error in adding product:', err);
        // res.status(500).json({ error: 'Server error' });
        if (err.code === 11000) {
            res.status(400).json({ error: 'pdtid must be unique.' });
        } else {
            console.error('Error in adding product:', err);
            res.status(500).json({ error: 'Server error' });
        }
    }
});



app.put('/products/:id', async (req, res) => {
    try {
         // Convert the provided ID to ObjectId
        // const productId =new mongoose.Types.ObjectId(req.params.id);
        const updatedProduct = await Product.findOneAndUpdate( { pdtid: req.params.id }, req.body, { new: true });
        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(updatedProduct);
    } catch (err) {
        console.error('Error in updating product:', err);
        res.status(500).json({ error: 'Server error' });
    }
});
app.delete('/products/:id', async (req, res) => {
    await Product.findOneAndDelete({ pdtid: req.params.id });
    res.json({ message: 'Product deleted' });
});

// Start server
app.listen(3000, () => console.log('Server running on http://localhost:3000'));
