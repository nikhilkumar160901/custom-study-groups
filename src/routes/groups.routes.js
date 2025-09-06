import { Router } from 'express';
import { verifyJwt } from '../middlewares/auth.js';
import { createGroup, addMember } from '../controllers/groups.controller.js';
import { addGoal, editGoal } from '../controllers/goal.controller.js';
import { addActivity } from '../controllers/activity.controller.js';
import { getLeaderboard } from '../controllers/leaderboard.controller.js';
import { getProgress } from '../controllers/progress.controller.js';


const router = Router();


router.post('/', verifyJwt, createGroup);
router.post('/:id/member', verifyJwt, addMember);
router.post('/:id/goal', verifyJwt, addGoal);
router.patch('/:id/goal', verifyJwt, editGoal);
router.post('/:id/activity', verifyJwt, addActivity);
router.get('/:id/leaderboard', verifyJwt, getLeaderboard);
router.get('/:id/progress', verifyJwt, getProgress);


export default router;







/**
 * @swagger
 * tags:
 *   name: Groups
 *   description: Group management APIs
 */

/**
 * @swagger
 * /groups:
 *   post:
 *     summary: Create a new group
 *     tags: [Groups]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Group created successfully
 */




/**
 * @swagger
 * /groups/{id}/member:
 *   post:
 *     summary: Add a member to a group
 *     tags: [Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Member added successfully
 */


/**
 * @swagger
 * /groups/{id}/goal:
 *   post:
 *     summary: Add a new goal to a group
 *     tags: [Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               target:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Goal added successfully
 */


/**
 * @swagger
 * /groups/{id}/goal:
 *   patch:
 *     summary: Edit an existing goal in a group
 *     tags: [Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               goalId:
 *                 type: string
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               target:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Goal updated successfully
 */



/**
 * @swagger
 * /groups/{id}/activity:
 *   post:
 *     summary: Add an activity to a group
 *     tags: [Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               description:
 *                 type: string
 *               points:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Activity added successfully
 */



/**
 * @swagger
 * /groups/{id}/leaderboard:
 *   get:
 *     summary: Get leaderboard of a group
 *     tags: [Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     responses:
 *       200:
 *         description: Leaderboard retrieved successfully
 */





/**
 * @swagger
 * /groups/{id}/progress:
 *   get:
 *     summary: Get progress of a group
 *     tags: [Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     responses:
 *       200:
 *         description: Progress retrieved successfully
 */