const registrationErrors = require('../registration');
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const { protect } = require('../middleware/authMiddleware');

// The browser crops and re-encodes the photo before sending it.
function validPhoto(photo) {
  if (photo === '') return true;
  if (typeof photo !== 'string' || photo.length > 85000 ||
      !/^data:image\/jpeg;base64,[a-z0-9+/]+={0,2}$/i.test(photo)) return false;
  const bytes = Buffer.from(photo.split(',')[1], 'base64');
  return bytes.length > 100 && bytes.readUInt16BE(0) === 0xffd8 &&
    bytes.readUInt16BE(bytes.length - 2) === 0xffd9;
}

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  const errors = registrationErrors(req.body || {});
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: Object.values(errors)[0], errors });
  }
  const { name, email, password, phone, photo = '' } = req.body;
  if (!validPhoto(photo)) return res.status(400).json({ message: 'Invalid profile photo.' });

  try {
    const exists = await User.findOne({ email });

    if (exists)
      return res.status(400).json({
        message: 'Email already exists'
      });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      phone,
      photo
    });

    res.json({
      token: generateToken(user._id),
      user: {
        name: user.name,
        role: user.role,
        photo: user.photo || ''
      }
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).select('+photo');

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({
        message: 'Invalid credentials'
      });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        name: user.name,
        role: user.role,
        photo: user.photo || ''
      }
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

router.put('/profile-photo', protect, async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Please log in again.' });
  if (req.user.role !== 'user') return res.status(403).json({ message: 'Citizen accounts only.' });
  const photo = req.body?.photo;
  if (!validPhoto(photo)) return res.status(400).json({ message: 'Invalid profile photo.' });
  const updated = await User.findByIdAndUpdate(req.user._id, { $set: { photo } });
  if (!updated) return res.status(404).json({ message: 'Account no longer exists.' });
  res.json({ photo });
});

module.exports = router;