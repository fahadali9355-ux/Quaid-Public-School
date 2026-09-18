import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import compression from 'compression';
import prisma from './lib/prisma';
import authRoutes from './routes/authRoutes';
import adminRoutes from './routes/adminRoutes';
import teacherRoutes from './routes/teacherRoutes';
import studentRoutes from './routes/studentRoutes';
import publicRoutes from './routes/publicRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(compression()); // Gzip/Brotli response compression for ultra-fast payload delivery
app.use(express.json({ limit: '10mb' }));

// --- API ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/public', publicRoutes);

// Health check
app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'Quaid Public School API is running.' });
});

// Database Keep-Alive Heartbeat (Runs every 4 mins to prevent Neon serverless cold starts)
const KEEP_ALIVE_INTERVAL_MS = 4 * 60 * 1000; // 4 minutes
setInterval(async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    console.warn('DB Keep-Alive Ping:', (err as Error).message);
  }
}, KEEP_ALIVE_INTERVAL_MS);

// Render Web Service Keep-Alive Ping (Runs every 12 mins to prevent Render free-tier spin down)
const backendUrl = process.env.RENDER_EXTERNAL_URL || process.env.BACKEND_URL;
if (backendUrl) {
  const RENDER_PING_INTERVAL_MS = 5 * 60 * 1000; // 12 minutes
  setInterval(async () => {
    try {
      const pingUrl = backendUrl.endsWith('/') ? backendUrl : `${backendUrl}/`;
      const response = await fetch(pingUrl);
      console.log(`📡 Render Keep-Alive Ping: [${response.status}] ${pingUrl}`);
    } catch (err) {
      console.warn('Render Keep-Alive Ping error:', (err as Error).message);
    }
  }, RENDER_PING_INTERVAL_MS);
}

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});