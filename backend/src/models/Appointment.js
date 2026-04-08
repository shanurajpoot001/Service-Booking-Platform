const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    timeSlot: { type: String, required: true },
    status: { type: String, enum: ['booked', 'cancelled'], default: 'booked' }
  },
  { timestamps: true }
);

appointmentSchema.index({ userId: 1, providerId: 1, date: 1, timeSlot: 1 }, { unique: true });

module.exports = mongoose.model('Appointment', appointmentSchema);

