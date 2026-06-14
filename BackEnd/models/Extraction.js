import mongoose from 'mongoose';

const extractionSchema = new mongoose.Schema({
  file_id:        { type: String, required: true, unique: true },
  extracted_text: String,
  ai_summary:     String,
  ai_entities:    { type: String, default: '[]' },
  ai_key_data:    { type: String, default: '{}' },
  status:         { type: String, default: 'pending' },
  created_at:     { type: Date, default: Date.now }
}, { versionKey: false });

export default mongoose.model('Extraction', extractionSchema);
