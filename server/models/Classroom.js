import mongoose from 'mongoose';

const studentSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    nickname: { type: String, required: true },
    grade: { type: String, required: true },
    pin: { type: String, default: '0000' },
    avatar: { type: String, default: '🦊' },
    pacing: { type: String, default: 'Flexible' }
  },
  { _id: false }
);

const fileSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    size: { type: Number, required: true },
    type: { type: String, default: 'application/octet-stream' },
    sha256: { type: String, required: true },
    addedAt: { type: String, required: true },
    gridFsId: { type: mongoose.Schema.Types.ObjectId, ref: 'assignment_files.files' }
  },
  { _id: false }
);

const reviewSubSchema = new mongoose.Schema(
  {
    score: { type: Number, required: true },
    max: { type: Number, required: true },
    feedback: { type: String, required: true },
    reviewedAt: { type: String }
  },
  { _id: false }
);

const submissionSubSchema = new mongoose.Schema(
  {
    text: { type: String, default: '' },
    files: [fileSubSchema],
    submittedAt: { type: String, required: true },
    review: { type: reviewSubSchema, default: null },
    history: [mongoose.Schema.Types.Mixed]
  },
  { _id: false }
);

const taskSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    studentId: { type: String, required: true },
    title: { type: String, required: true },
    subject: { type: String, default: 'General' },
    week: { type: String, default: 'Week 1' },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Submitted', 'Completed', 'Blocked'],
      default: 'Pending'
    },
    contentPath: { type: String },
    dueDate: { type: String },
    instructions: { type: String }
  },
  { _id: false }
);

const classroomSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    version: {
      type: Number,
      default: 1
    },
    title: {
      type: String,
      default: 'My Homeschool Classroom'
    },
    students: [studentSubSchema],
    activeStudentId: {
      type: String,
      default: ''
    },
    tasks: [taskSubSchema],
    submissions: {
      type: Map,
      of: submissionSubSchema,
      default: () => new Map()
    },
    drafts: {
      type: Map,
      of: String,
      default: () => new Map()
    },
    bookmarks: {
      type: [String],
      default: []
    },
    notes: {
      type: Map,
      of: String,
      default: () => new Map()
    },
    educator: {
      type: String,
      default: ''
    },
    settings: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: () => new Map()
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        // Format to match exact frontend validateClassroom contract
        return {
          version: ret.version || 1,
          students: ret.students || [],
          activeStudentId: ret.activeStudentId || '',
          tasks: ret.tasks || [],
          submissions: ret.submissions || {},
          drafts: ret.drafts || {},
          bookmarks: ret.bookmarks || [],
          notes: ret.notes || {},
          educator: ret.educator || '',
          settings: ret.settings || {},
          updatedAt: ret.updatedAt ? ret.updatedAt.toISOString() : new Date().toISOString()
        };
      }
    }
  }
);

export const Classroom = mongoose.model('Classroom', classroomSchema);
