import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  level: String,
  duration: String,
  fee: Number,
  badge: String,
  image: String,
  tags: String,
  icon: String
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

export default mongoose.model('Course', courseSchema);
