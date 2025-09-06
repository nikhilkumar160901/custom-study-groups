import mongoose from 'mongoose';
import { config } from './env.js';


export const connectMongo = async () => {
mongoose.set('strictQuery', true);
await mongoose.connect(config.mongoURI, {
serverSelectionTimeoutMS: 10000
});
console.log('✅ Mongo connected');
};