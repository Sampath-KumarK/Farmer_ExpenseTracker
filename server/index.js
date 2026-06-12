import express from 'express';
import dotenv from 'dotenv';
// Load env variables
dotenv.config();
import cors from 'cors';
import morgan from 'morgan';
import connectDB from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import passport from 'passport';
import session from 'express-session';
import './config/passport.js';

// Import Routes
import authRoutes from './routes/auth.js';
import cropRoutes from './routes/crops.js';
import expenseRoutes from './routes/expenses.js';
import fertilizerRoutes from './routes/fertilizers.js';
import workerRoutes from './routes/workers.js';
import incomeRoutes from './routes/income.js';
import reportRoutes from './routes/reports.js';
import dashboardRoutes from './routes/dashboard.js';

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.initialize());
app.use(passport.session());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/fertilizers', fertilizerRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/income', incomeRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Agri Expense Tracker API is running' });
});

// Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
