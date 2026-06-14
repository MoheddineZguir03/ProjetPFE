import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './db/mongoose.js';

import authRouter    from './routes/auth.js';
import filesRouter   from './routes/files.js';
import historyRouter from './routes/history.js';
import reviewsRouter from './routes/reviews.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',    authRouter);
app.use('/api/files',   filesRouter);
app.use('/api/history', historyRouter);
app.use('/api/reviews', reviewsRouter);

app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.message || 'Erreur serveur' });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ DocExtract AI Backend → http://localhost:${PORT}`);
    console.log(`   OCR       : ✓ Tesseract.js (hors ligne)`);
  });
}).catch(err => {
  console.error('❌ Connexion MongoDB échouée :', err.message);
  process.exit(1);
});
