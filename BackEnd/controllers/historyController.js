import History from '../models/History.js';
import File from '../models/File.js';
import Extraction from '../models/Extraction.js';

export async function getHistory(req, res) {
  const histories = await History.find({ user_id: req.user.id })
    .sort({ created_at: -1 })
    .limit(200)
    .lean();

  const fileIds = [...new Set(histories.filter(h => h.file_id).map(h => h.file_id))];
  const files = await File.find({ _id: { $in: fileIds } }).lean();
  const extractions = await Extraction.find({ file_id: { $in: fileIds } }).lean();

  const fileMap = Object.fromEntries(files.map(f => [f._id, f]));
  const extMap  = Object.fromEntries(extractions.map(e => [e.file_id, e]));

  res.json(histories.map(h => ({
    id:               h._id,
    action:           h.action,
    details:          h.details,
    created_at:       h.created_at,
    original_name:    fileMap[h.file_id]?.original_name,
    extension:        fileMap[h.file_id]?.extension,
    size:             fileMap[h.file_id]?.size,
    file_id:          h.file_id,
    ai_summary:       extMap[h.file_id]?.ai_summary,
    extraction_status: extMap[h.file_id]?.status
  })));
}

export async function deleteHistoryItem(req, res) {
  const { id } = req.params;
  const result = await History.deleteOne({ _id: id, user_id: req.user.id });
  if (result.deletedCount === 0) return res.status(404).json({ error: 'Entrée introuvable' });
  res.json({ success: true });
}

export async function clearHistory(req, res) {
  await History.deleteMany({ user_id: req.user.id });
  res.json({ success: true });
}
