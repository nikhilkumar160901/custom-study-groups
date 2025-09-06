import mongoose from 'mongoose';


const GroupGoalSchema = new mongoose.Schema({
groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudyGroup', required: true, index: true },
title: { type: String, required: true },
subjectIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true }],
metric: { type: String, enum: ['questionsSolved', 'timeSpent'], default: 'questionsSolved' },
totalTarget: { type: Number, required: true },
startDate: { type: Date, required: true },
deadline: { type: Date },
frequency: { type: String, enum: ['once', 'daily', 'weekly'], default: 'once' },
isActive: { type: Boolean, default: true },
archivedAt: { type: Date },
createdAt: { type: Date, default: Date.now }
});


GroupGoalSchema.index({ groupId: 1, isActive: 1 });


export default mongoose.model('GroupGoal', GroupGoalSchema);