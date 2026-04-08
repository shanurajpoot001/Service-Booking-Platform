const express = require('express');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Provider = require('../models/Provider');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.use(authRequired);

router.get('/', async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.id);
  const items = await Appointment.find({ userId, status: 'booked' })
    .sort({ createdAt: -1 })
    .populate('providerId');

  return res.json(
    items.map((a) => ({
      id: a._id.toString(),
      date: a.date,
      timeSlot: a.timeSlot,
      status: a.status,
      createdAt: a.createdAt,
      provider: a.providerId
        ? {
            id: a.providerId._id.toString(),
            name: a.providerId.name,
            category: a.providerId.category,
            image: a.providerId.image,
            location: a.providerId.location
          }
        : null
    }))
  );
});

router.post('/', async (req, res) => {
  try {
    const { providerId, date, timeSlot } = req.body || {};
    if (!providerId || !date || !timeSlot) {
      return res.status(400).json({ message: 'providerId, date, timeSlot are required' });
    }

    const provider = await Provider.findById(providerId);
    if (!provider) return res.status(404).json({ message: 'Provider not found' });

    if (Array.isArray(provider.timeSlots) && provider.timeSlots.length > 0) {
      const ok = provider.timeSlots.includes(timeSlot);
      if (!ok) return res.status(400).json({ message: 'Invalid time slot for provider' });
    }

    const appointment = await Appointment.create({
      userId: new mongoose.Types.ObjectId(req.user.id),
      providerId: new mongoose.Types.ObjectId(providerId),
      date,
      timeSlot,
      status: 'booked'
    });

    return res.status(201).json({
      id: appointment._id.toString(),
      date: appointment.date,
      timeSlot: appointment.timeSlot,
      status: appointment.status
    });
  } catch (e) {
    if (e && e.code === 11000) {
      return res.status(409).json({ message: 'This slot is already booked.' });
    }
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.id);
  const appt = await Appointment.findOne({ _id: req.params.id, userId });
  if (!appt) return res.status(404).json({ message: 'Appointment not found' });

  appt.status = 'cancelled';
  await appt.save();
  return res.json({ message: 'Cancelled' });
});

module.exports = router;

