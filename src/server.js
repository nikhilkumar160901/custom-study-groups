import { config } from './config/env.js';
import { connectMongo } from './config/db.js';
import { connectRedis } from './config/redis.js';
import app from './app.js';


const start = async () => {
    try {
        await connectMongo();
        await connectRedis();
        app.listen(config.port, () => console.log(`🚀 Server running on :${config.port}`));
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};


start();