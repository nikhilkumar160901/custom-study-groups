import mongoose from 'mongoose';


const StudyGroupSchema = new mongoose.Schema({
    name: { type: String, required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    activeGoal: { type: mongoose.Schema.Types.ObjectId, ref: 'GroupGoal', default: null },
    createdAt: { type: Date, default: Date.now }
});


StudyGroupSchema.index({ creator: 1 }, { unique: true });
StudyGroupSchema.index({ name: 1 });


export default mongoose.model('StudyGroup', StudyGroupSchema);