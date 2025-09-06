import Redis from 'ioredis';
import { config } from './env.js';


export const redis = new Redis(config.redisUrl, {
lazyConnect: true,
maxRetriesPerRequest: 2
});


export const connectRedis = async () => {
await redis.connect();
console.log('✅ Redis connected');
};