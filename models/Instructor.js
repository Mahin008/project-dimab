import mongoose from 'mongoose';

const instructorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: String,
  experience: String,
  rating: Number,
  color1: String,
  color2: String,
  instrument_icon: String
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

export default mongoose.model('Instructor', instructorSchema);
