import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user_name: { type: String, required: true },
  rating:    { type: Number, required: true, min: 1, max: 5 },
  comment:   { type: String, required: true },
  created_at: { type: Date, default: Date.now }
}, { versionKey: false });

export default mongoose.model('Review', reviewSchema);
