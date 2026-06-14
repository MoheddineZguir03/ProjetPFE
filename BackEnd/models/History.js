import mongoose from 'mongoose';

const historySchema = new mongoose.Schema({
  user_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  file_id:    String,
  action:     { type: String, required: true },
  details:    String,
  created_at: { type: Date, default: Date.now }
}, { versionKey: false });

export default mongoose.model('History', historySchema);
