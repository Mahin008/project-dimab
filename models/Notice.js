import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  type: { type: String, default: 'info' },
  urgent: { type: Boolean, default: false }
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

export default mongoose.model('Notice', noticeSchema);
