import dotenv from 'dotenv';
dotenv.config();


export const config = {
env: process.env.NODE_ENV || 'development',
port: Number(process.env.PORT || 5001),
mongoURI: process.env.MONGO_URI,
jwtSecret: process.env.JWT_SECRET,
jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
redisUrl: process.env.REDIS_URL,
googleClientId: process.env.GOOGLE_CLIENT_ID
};