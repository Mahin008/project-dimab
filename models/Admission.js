import mongoose from 'mongoose';

const admissionSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  full_name: { type: String, required: true },
  phone: String,
  date_of_birth: Date,
  address: String,
  course_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  experience_level: String,
  application_date: { type: Date, default: Date.now },
  status: { type: String, default: 'pending' }
});

export default mongoose.model('Admission', admissionSchema);
