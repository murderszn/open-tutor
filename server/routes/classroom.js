import express from 'express';
import { Classroom } from '../models/Classroom.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Helper to convert plain JS objects/maps to Mongoose Map compatible format
function toMap(obj) {
  if (!obj || typeof obj !== 'object') return new Map();
  if (obj instanceof Map) return obj;
  return new Map(Object.entries(obj));
}

// Helper to retrieve active classroom for current educator
async function getOrCreateActiveClassroom(user) {
  let classroom = null;
  if (user.activeClassroomId) {
    classroom = await Classroom.findById(user.activeClassroomId);
  }
  if (!classroom) {
    classroom = await Classroom.findOne({ ownerId: user._id }).sort({ updatedAt: -1 });
  }
  if (!classroom) {
    classroom = await Classroom.create({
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
  }
  return classroom;
}

// Apply updates to classroom Mongoose document
function applyClassroomUpdates(doc, payload) {
  if (Array.isArray(payload.students)) {
    doc.students = payload.students.map(s => ({
      id: String(s.id || ''),
      nickname: String(s.nickname || '').trim(),
      grade: String(s.grade || '').trim(),
      pin: String(s.pin || '0000').slice(0, 4),
      avatar: String(s.avatar || '🦊'),
      pacing: String(s.pacing || 'Flexible')
    }));
  }

  if (typeof payload.activeStudentId === 'string') {
    doc.activeStudentId = payload.activeStudentId;
  }

  if (Array.isArray(payload.tasks)) {
    doc.tasks = payload.tasks.map(t => ({
      id: String(t.id || ''),
      studentId: String(t.studentId || ''),
      title: String(t.title || '').trim(),
      subject: String(t.subject || 'General').trim(),
      week: String(t.week || 'Week 1').trim(),
      status: ['Pending', 'In Progress', 'Submitted', 'Completed', 'Blocked'].includes(t.status)
        ? t.status
        : 'Pending',
      contentPath: t.contentPath ? String(t.contentPath) : undefined,
      dueDate: t.dueDate ? String(t.dueDate) : undefined,
      instructions: t.instructions ? String(t.instructions) : undefined
    }));
  }

  if (payload.submissions && typeof payload.submissions === 'object') {
    doc.submissions = toMap(payload.submissions);
  }

  if (payload.drafts && typeof payload.drafts === 'object') {
    doc.drafts = toMap(payload.drafts);
  }

  if (Array.isArray(payload.bookmarks)) {
    doc.bookmarks = payload.bookmarks.map(String);
  }

  if (payload.notes && typeof payload.notes === 'object') {
    doc.notes = toMap(payload.notes);
  }

  if (typeof payload.educator === 'string') {
    doc.educator = payload.educator;
  }

  if (payload.settings && typeof payload.settings === 'object') {
    doc.settings = toMap(payload.settings);
  }

  doc.version = (doc.version || 1) + 1;
}

// GET /api/classroom - Load user's active classroom
router.get('/', requireAuth, async (req, res) => {
  try {
    const classroom = await getOrCreateActiveClassroom(req.user);
    return res.status(200).json(classroom.toJSON());
  } catch (error) {
    console.error('[Classroom GET Error]:', error);
    return res.status(500).json({ error: 'Failed to fetch classroom data.' });
  }
});

// PUT /api/classroom - Save user's classroom with optimistic concurrency
router.put('/', requireAuth, async (req, res) => {
  try {
    const payload = req.body?.classroom || req.body;
    const lastKnownUpdatedAt = req.body?.lastKnownUpdatedAt || req.headers['if-unmodified-since'];
    const force = req.query.force === 'true';

    if (!payload || typeof payload !== 'object') {
      return res.status(400).json({ error: 'Valid classroom data object is required.' });
    }

    const classroom = await getOrCreateActiveClassroom(req.user);

    // Optimistic concurrency check: if client specified when it last read the classroom,
    // ensure no other client updated it in the meantime.
    if (!force && lastKnownUpdatedAt && classroom.updatedAt) {
      const clientTime = new Date(lastKnownUpdatedAt).getTime();
      const serverTime = new Date(classroom.updatedAt).getTime();
      // Allow a 1-second drift buffer
      if (serverTime - clientTime > 1000) {
        return res.status(409).json({
          error: 'Conflict: Classroom data has been updated on another device.',
          serverClassroom: classroom.toJSON()
        });
      }
    }

    applyClassroomUpdates(classroom, payload);
    await classroom.save();

    return res.status(200).json(classroom.toJSON());
  } catch (error) {
    console.error('[Classroom PUT Error]:', error);
    return res.status(500).json({ error: 'Failed to save classroom data.' });
  }
});

// POST /api/classroom/sync - Bidirectional synchronization helper
router.post('/sync', requireAuth, async (req, res) => {
  try {
    const { classroom: clientClassroom, clientUpdatedAt } = req.body || {};

    if (!clientClassroom || typeof clientClassroom !== 'object') {
      return res.status(400).json({ error: 'Classroom data is required for sync.' });
    }

    const classroom = await getOrCreateActiveClassroom(req.user);

    const clientTime = clientUpdatedAt ? new Date(clientUpdatedAt).getTime() : 0;
    const serverTime = classroom.updatedAt ? new Date(classroom.updatedAt).getTime() : 0;

    // If client is newer by more than 1 second, save client data to server
    if (clientTime > serverTime + 1000) {
      applyClassroomUpdates(classroom, clientClassroom);
      await classroom.save();
      return res.status(200).json({
        status: 'pushed',
        classroom: classroom.toJSON()
      });
    }

    // If server is newer by more than 1 second, tell client to update its local state
    if (serverTime > clientTime + 1000) {
      return res.status(200).json({
        status: 'pulled',
        classroom: classroom.toJSON()
      });
    }

    // Otherwise, they are in sync
    return res.status(200).json({
      status: 'synced',
      classroom: classroom.toJSON()
    });
  } catch (error) {
    console.error('[Classroom Sync Error]:', error);
    return res.status(500).json({ error: 'Failed to sync classroom data.' });
  }
});

export default router;
