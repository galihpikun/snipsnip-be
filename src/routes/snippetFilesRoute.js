import express from 'express';
import { jwtMiddleware } from '../middlewares/authMiddleware.js';
import { createSnippetFile, deleteSnippetFile, getSnippetFiles, updateSnippetFile } from '../controllers/snippetFilesController.js';

const snippetFilesRouter = express.Router();

snippetFilesRouter.get('/:id', jwtMiddleware, getSnippetFiles);
snippetFilesRouter.post('/:id', jwtMiddleware, createSnippetFile);
snippetFilesRouter.patch('/:id', jwtMiddleware, updateSnippetFile);
snippetFilesRouter.delete('/:id', jwtMiddleware, deleteSnippetFile);

export default snippetFilesRouter;