import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import filesRouter from './routes/files.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/files', filesRouter);

app.listen(PORT, () => {
  console.log(`Backend démarré sur http://localhost:${PORT}`);
});