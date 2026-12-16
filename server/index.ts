import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ProductModel, OrderModel, UserModel } from './models.ts';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://ankitasharma14112003_db_user:012aaassS@cluster0.okrtwia.mongodb.net/artify?retryWrites=true&w=majority";
const JWT_SECRET = process.env.JWT_SECRET || "artify_secret_key_123";

// Fix: Cast middleware to any to avoid strict type mismatch with Express definitions in this environment
app.use(cors() as any);
app.use(express.json() as any);

// Database Connection
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB Atlas Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Middleware to verify Token
const authMiddleware = async (req: any, res: any, next: any) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// --- Routes ---

// Products
app.get('/api/products', async (req, res) => {
  try {
    const products = await ProductModel.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching products' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Auth
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await UserModel.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new UserModel({ name, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, wishlist: [] } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await UserModel.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, wishlist: user.wishlist } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// User Data (Protected)
app.get('/api/user/profile', authMiddleware, async (req: any, res) => {
  try {
    const user = await UserModel.findById(req.user).select('-password').populate('wishlist');
    const orders = await OrderModel.find({ user: req.user }).populate('items.product');
    res.json({ user, orders });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/user/wishlist', authMiddleware, async (req: any, res) => {
  const { productId } = req.body;
  try {
    const user = await UserModel.findById(req.user);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const index = user.wishlist.indexOf(productId);
    if (index === -1) {
      user.wishlist.push(productId); // Add
    } else {
      user.wishlist.splice(index, 1); // Remove
    }
    await user.save();
    // Return updated wishlist (populated)
    const updatedUser = await UserModel.findById(req.user).populate('wishlist');
    res.json(updatedUser?.wishlist);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Orders
app.post('/api/orders', async (req, res) => {
  // Check for auth token header to link user if logged in
  const token = req.header('Authorization')?.replace('Bearer ', '');
  let userId = null;
  
  if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        userId = decoded.id;
      } catch(e) {}
  }

  try {
    const newOrder = new OrderModel({
        ...req.body,
        user: userId
    });
    const savedOrder = await newOrder.save();
    
    // Mock SendGrid call
    console.log(`Sending email invoice to ${req.body.email}...`);
    
    res.status(201).json(savedOrder);
  } catch (err) {
    res.status(400).json({ message: 'Error creating order' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});