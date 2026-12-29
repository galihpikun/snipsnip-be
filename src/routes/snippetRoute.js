import { createSnippet, deleteSnippet, getSharedSnippet, getSnippetById, getSnippets, togglePinSnippet, toggleShareSnippet, updateSnippet } from "../controllers/snippetController.js";
import { jwtMiddleware } from "../middlewares/authMiddleware.js";
import express from 'express';

const routerSnippet = express.Router();
// Statis
routerSnippet.post('/', jwtMiddleware, createSnippet);
routerSnippet.get('/', jwtMiddleware, getSnippets);
routerSnippet.get('/shared/:shareId', getSharedSnippet);

// Dinamis
routerSnippet.patch('/:id/pin', jwtMiddleware, togglePinSnippet);
routerSnippet.patch('/:id/share', jwtMiddleware, toggleShareSnippet);
routerSnippet.put('/:id', jwtMiddleware, updateSnippet);
routerSnippet.delete('/:id', jwtMiddleware, deleteSnippet);
routerSnippet.get('/:id', jwtMiddleware, getSnippetById);

export default routerSnippet;