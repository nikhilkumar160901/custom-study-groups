import mongoose from 'mongoose';
import User from '../models/User.js';
import StudyGroup from '../models/StudyGroup.js';
import GroupGoal from '../models/GroupGoal.js';
import { created, fail, ok } from '../utils/apiResponse.js';
import { createGroupSchema, addMemberSchema } from '../utils/validators.js';


export const createGroup = async (req, res, next) => {
    try {
        const { value, error } = createGroupSchema.validate(req.body);
        if (error) return fail(res, 400, error.message, 'VALIDATION_ERROR');


        const creatorId = new mongoose.Types.ObjectId(req.user.id);



        const exists = await StudyGroup.findOne({ creator: creatorId }).lean();
        if (exists) return fail(res, 409, 'User already created a group', 'CREATOR_ALREADY_HAS_GROUP');



        const creator = await User.findById(creatorId).lean();
        const memberEmails = value.members || [];
        const members = await User.find({ email: { $in: memberEmails } }, '_id email').lean();

        const uniqueMemberIds = [...new Set([creatorId.toString(), ...members.map(m => m._id.toString())])].map(id => new mongoose.Types.ObjectId(id));


        const group = await StudyGroup.create({ name: value.name, creator: creatorId, members: uniqueMemberIds });


        return created(res, 'Group created successfully', {
            groupId: group._id,
            name: group.name,
            creator: creator.email,
            members: members.length ? members.map(m => m.email).concat(creator.email) : [creator.email],
            activeGoal: null,
            createdAt: group.createdAt
        });
    } catch (err) { next(err); }
};

export const addMember = async (req, res, next) => {
    try {
        const { value, error } = addMemberSchema.validate(req.body);
        if (error) return fail(res, 400, error.message, 'VALIDATION_ERROR');


        const group = await StudyGroup.findById(req.params.id);
        if (!group) return fail(res, 404, 'Group not found', 'NOT_FOUND');


        if (group.creator.toString() !== req.user.id) return fail(res, 403, 'Only the creator can add members', 'FORBIDDEN');


        const user = await User.findOne({ email: value.email });
        if (!user) return fail(res, 404, 'User not found', 'USER_NOT_FOUND');


        const already = group.members.some(m => m.toString() === user._id.toString());
        if (already) return fail(res, 409, 'User is already a member of this group', 'USER_ALREADY_MEMBER', `The email ${user.email} is already part of this group.`);


        group.members.push(user._id);
        await group.save();


        return ok(res, 'Member added', { groupId: group._id, members: group.members });
    } catch (err) { next(err); }
};