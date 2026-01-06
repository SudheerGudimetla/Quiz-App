import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { connectDB } from './config/db.js';
import userRouter from './routes/userRoutes.js';
import resultRouter from './routes/resultRoutes.js';
import questionRouter from './routes/questionRoutes.js';

const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to Database
connectDB().catch(err => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
});

// Routes
app.use('/api/auth', userRouter);
app.use('/api/results', resultRouter);
app.use('/api/questions', questionRouter);

// Health Check Route
app.get('/', (req, res) => {
    res.json({ status: 'success', message: 'API WORKING' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        status: 'error',
        message: 'Something went wrong!'
    });
});

// Start server
const server = app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! Shutting down...');
    console.error(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});

// touch to force nodemon reload when this file is edited