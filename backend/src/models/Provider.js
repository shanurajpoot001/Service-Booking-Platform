const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    location: { type: String, default: '' },
    timeSlots: { type: [String], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Provider', providerSchema);

