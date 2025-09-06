import mongoose from 'mongoose';


const GroupMemberActivitySchema = new mongoose.Schema({
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudyGroup', required: true, index: true },
    goalId: { type: mongoose.Schema.Types.ObjectId, ref: 'GroupGoal', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    status: { type: String, enum: ['solved', 'correct', 'attempted'], required: true },
    timeSpent: { type: Number, default: 0 },
    timestamp: { type: Date, required: true, index: true }
}, { timestamps: true });



GroupMemberActivitySchema.index({ goalId: 1, userId: 1, questionId: 1 }, { unique: true });


export default mongoose.model('GroupMemberActivity', GroupMemberActivitySchema);