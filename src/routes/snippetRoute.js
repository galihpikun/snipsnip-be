import { createSnippet, deleteSnippet, getSharedSnippet, getSnippetById, getSnippets, togglePinSnippet, toggleShareSnippet, updateSnippet } from "../controllers/snippetController.js";
import { jwtMiddleware } from "../middlewares/authMiddleware.js";
import express from 'express';

const snippetRouter = express.Router();
snippetRouter.post('/', jwtMiddleware, createSnippet);
snippetRouter.get('/', jwtMiddleware, getSnippets);
snippetRouter.get('/shared/:shareId', getSharedSnippet);

snippetRouter.patch('/:id/pin', jwtMiddleware, togglePinSnippet);
snippetRouter.patch('/:id/share', jwtMiddleware, toggleShareSnippet);
snippetRouter.put('/:id', jwtMiddleware, updateSnippet);
snippetRouter.delete('/:id', jwtMiddleware, deleteSnippet);
snippetRouter.get('/:id', jwtMiddleware, getSnippetById);

export default snippetRouter;