import { existsSync, unlinkSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import File from '../models/File.js';
import History from '../models/History.js';
import Extraction from '../models/Extraction.js';
import { extractDocument } from '../services/aiExtraction.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../uploads');

export const uploadFile = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Aucun fichier reçu' });

  const fileId = req.file.filename.replace(/\.[^.]+$/, '');
  const filePath = path.join(uploadsDir, req.file.filename);

  let newFile;
  try {
    newFile = await new File({
      _id: fileId,
      user_id: req.user.id,
      original_name: req.file.originalname,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
      extension: path.extname(req.file.originalname).slice(1).toUpperCase()
    }).save();

    await History.create({
      user_id: req.user.id,
      file_id: fileId,
      action: 'upload',
      details: `Fichier déposé : ${req.file.originalname}`
    });

    await Extraction.create({ file_id: fileId, status: 'processing' });
  } catch (err) {
    // Si MongoDB échoue, supprimer le fichier déjà sauvé par multer
    if (existsSync(filePath)) unlinkSync(filePath);
    console.error('[uploadFile]', err.message);
    return res.status(500).json({ error: 'Erreur lors de l\'enregistrement du fichier' });
  }

  extractDocument(filePath, req.file.mimetype, req.file.originalname)
    .then(result => Extraction.updateOne({ file_id: fileId }, { $set: result }))
    .catch(err => {
      Extraction.updateOne({ file_id: fileId }, { $set: { status: 'error' } });
      console.error('[Upload extraction error]', err.message);
    });

  res.status(201).json({
    id: fileId,
    ...newFile.toObject(),
    uploadedAt: new Date().toISOString(),
    extraction_status: 'processing'
  });
};

export const getFiles = async (req, res) => {
  const files = await File.find({ user_id: req.user.id }).sort({ uploaded_at: -1 }).lean();
  const fileIds = files.map(f => f._id);
  const extractions = await Extraction.find({ file_id: { $in: fileIds } }).lean();
  const extMap = Object.fromEntries(extractions.map(e => [e.file_id, e]));

  res.json(files.map(f => ({
    ...f,
    id: f._id,
    ai_summary: extMap[f._id]?.ai_summary,
    ai_entities: extMap[f._id]?.ai_entities,
    ai_key_data: extMap[f._id]?.ai_key_data,
    extraction_status: extMap[f._id]?.status
  })));
};

export const deleteFile = async (req, res) => {
  const { id } = req.params;
  const file = await File.findOne({ _id: id, user_id: req.user.id });
  if (!file) return res.status(404).json({ error: 'Fichier introuvable' });

  const filePath = path.join(uploadsDir, file.filename);
  if (existsSync(filePath)) unlinkSync(filePath);

  await History.create({
    user_id: req.user.id,
    file_id: id,
    action: 'delete',
    details: `Fichier supprimé : ${file.original_name}`
  });

  await Extraction.deleteOne({ file_id: id });
  await File.deleteOne({ _id: id });
  res.json({ message: 'Fichier supprimé' });
};

export const getFileData = async (req, res) => {
  const { id } = req.params;
  const file = await File.findOne({ _id: id, user_id: req.user.id });
  if (!file) return res.status(404).json({ error: 'Fichier introuvable' });

  const filePath = path.join(uploadsDir, file.filename);
  if (!existsSync(filePath)) return res.status(404).json({ error: 'Fichier physique manquant' });

  res.sendFile(filePath);
};

export const getExtraction = async (req, res) => {
  const { id } = req.params;
  const fileExists = await File.exists({ _id: id, user_id: req.user.id });
  if (!fileExists) return res.status(404).json({ error: 'Fichier introuvable' });

  const extraction = await Extraction.findOne({ file_id: id }).lean();
  if (!extraction) return res.status(404).json({ error: 'Extraction non trouvée' });

  res.json({
    ...extraction,
    ai_entities: JSON.parse(extraction.ai_entities || '[]'),
    ai_key_data: JSON.parse(extraction.ai_key_data || '{}')
  });
};
