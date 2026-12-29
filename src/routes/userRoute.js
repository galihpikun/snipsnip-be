import express from 'express';
import { jwtMiddleware } from '../middlewares/authMiddleware.js';
import { getUserById } from '../controllers/userController.js';

const userRouter = express.Router();

userRouter.get('/:id', jwtMiddleware, getUserById);

export default userRouter;