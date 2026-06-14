import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  _id:           { type: String },
  user_id:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  original_name: { type: String, required: true },
  filename:      { type: String, required: true },
  mimetype:      { type: String, required: true },
  size:          { type: Number, required: true },
  extension:     { type: String, required: true },
  uploaded_at:   { type: Date, default: Date.now }
}, { versionKey: false });

export default mongoose.model('File', fileSchema);
