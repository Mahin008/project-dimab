import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  enrollment_date: { type: Date, default: Date.now },
  status: { type: String, default: 'active' }
});

export default mongoose.model('Enrollment', enrollmentSchema);
