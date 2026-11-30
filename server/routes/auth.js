import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Classroom } from '../models/Classroom.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_in_production';
const TOKEN_EXPIRY = '30d';

function createToken(userId, role) {
  return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

// POST /api/auth/register - Register educator account
router.post('/register', async (req, res) => {
  try {
    const { email, password, displayName } = req.body || {};

    if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      displayName: (displayName && typeof displayName === 'string') ? displayName.trim() : normalizedEmail.split('@')[0],
      role: 'educator'
    });

    // Create a default initial classroom for this educator
    const classroom = await Classroom.create({
      ownerId: user._id,
      title: `${user.displayName || 'Homeschool'} Classroom`,
      version: 1,
      students: [],
      activeStudentId: '',
      tasks: [],
      submissions: new Map(),
      drafts: new Map(),
      bookmarks: [],
      notes: new Map(),
      educator: user.displayName || '',
      settings: new Map()
    });

    user.activeClassroomId = classroom._id;
    await user.save();

    const token = createToken(user._id, user.role);

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        displayName: user.displayName,
        role: user.role
      }
    });
  } catch (error) {
    console.error('[Auth Register Error]:', error);
    return res.status(500).json({ error: 'Server error while creating account.' });
  }
});

// POST /api/auth/login - Authenticate educator
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Ensure activeClassroomId is populated
    if (!user.activeClassroomId) {
      let classroom = await Classroom.findOne({ ownerId: user._id }).sort({ updatedAt: -1 });
      if (!classroom) {
        classroom = await Classroom.create({
          ownerId: user._id,
          title: `${user.displayName || 'Homeschool'} Classroom`,
          version: 1,
          students: [],
          tasks: []
        });
      }
      user.activeClassroomId = classroom._id;
      await user.save();
    }

    const token = createToken(user._id, user.role);

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        displayName: user.displayName,
        role: user.role
      }
    });
  } catch (error) {
    console.error('[Auth Login Error]:', error);
    return res.status(500).json({ error: 'Server error during sign in.' });
  }
});

// GET /api/auth/me - Verify current token and get educator profile
router.get('/me', requireAuth, (req, res) => {
  return res.status(200).json({
    user: {
      id: req.user._id,
      email: req.user.email,
      displayName: req.user.displayName,
      role: req.user.role
    }
  });
});

export default router;
