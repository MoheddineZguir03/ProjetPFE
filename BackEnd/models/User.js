import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  email:         { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  avatar_data:   String,
  created_at:    { type: Date, default: Date.now }
}, { versionKey: false });

export default mongoose.model('User', userSchema);
