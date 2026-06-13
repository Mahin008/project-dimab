import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: Number,
  payment_method: String,
  payment_date: { type: Date, default: Date.now },
  status: { type: String, default: 'completed' }
});

export default mongoose.model('Payment', paymentSchema);
