import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.routes.js';
import groupRoutes from './routes/groups.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { setupSwagger } from './swagger.js'; // ✅ import instead of require

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.set('trust proxy', 1);
app.use(rateLimit({ windowMs: 60 * 1000, max: 120 }));

app.get('/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));
app.use('/auth', authRoutes);
app.use('/groups', groupRoutes);

setupSwagger(app); // initialize swagger

app.use(errorHandler);

export default app;
