import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/QuizApp';
        // mongoose v6+ doesn't require useNewUrlParser/useUnifiedTopology options
        await mongoose.connect(mongoURI);
        console.log('DB CONNECTED');
    } catch (error) {
        console.error('DB Connection Error:', error.message);
        process.exit(1);
    }
};