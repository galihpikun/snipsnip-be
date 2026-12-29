import express from 'express';
import { getMe, login, logout, register, updateMe } from '../controllers/authController.js';
import { jwtMiddleware } from '../middlewares/authMiddleware.js';

const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.get('/get-me', jwtMiddleware, getMe);
authRouter.get('/logout', jwtMiddleware, logout);
authRouter.patch('/update-me', jwtMiddleware, updateMe);

export default authRouter;