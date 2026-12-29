import { prisma } from "../lib/prisma.js";

export const getSnippetFiles = async (req, res) => {
    const { id: snippetId } = req.params;

    try {
        const snippet = await prisma.snippets.findUnique({
            where: { id: snippetId },
            include: {
                snippets_files: true
            }
        });

        if (!snippet) {
            return res.status(404).json({
                code: 404,
                success: false,
                message: "Snippet tidak ditemukan"
            });
        }

        const { title, description, framework, language, snippets_files } = snippet;

        return res.status(200).json({
            code: 200,
            success: true,
            message: "Berhasil mengambil data snippet beserta file",
            data: {
                title,
                description,
                framework,
                language,
                files: snippets_files 
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            code: 500,
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        }); 
    }
};

export const createSnippetFile = async (req, res) => {
    const { id: snippetId } = req.params;
    const { filename, language, content } = req.body;

    if (!filename) {
        return res.status(400).json({
            code: 400,
            success: false,
            message: "Nama file tidak boleh kosong!"
        });
    }

    try {
        const parentSnippet = await prisma.snippets.findUnique({
            where: { id: snippetId }
        });

        if (!parentSnippet) {
            return res.status(404).json({
                code: 404,
                success: false,
                message: "Snippet parent tidak ditemukan"
            });
        }

        const createdFile = await prisma.snippets_files.create({
            data: {
                snippet_id: snippetId,
                filename,
                language,
                content
            }
        });

        return res.status(201).json({
            code: 201,
            success: true,
            message: "File snippet baru berhasil ditambahkan",
            data: createdFile
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            code: 500,
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        });
    }
};

export const updateSnippetFile = async (req, res) => {
    const { id: fileId } = req.params;
    const { filename, language, content } = req.body;

    try {
        const existingFile = await prisma.snippets_files.findUnique({
            where: { id: fileId }
        });

        if (!existingFile) {
            return res.status(404).json({
                code: 404,
                success: false,
                message: "File snippet tidak ditemukan"
            });
        }

        const updatedFile = await prisma.snippets_files.update({
            where: { id: fileId },
            data: {
                filename: filename !== undefined ? filename : existingFile.filename,
                language: language !== undefined ? language : existingFile.language,
                content: content !== undefined ? content : existingFile.content
            }
        });

        return res.status(200).json({
            code: 200,
            success: true,
            message: "File snippet berhasil diperbarui",
            data: updatedFile
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            code: 500,
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        });
    }
};


export const deleteSnippetFile = async (req, res) => {
    const { id: fileId } = req.params;

    try {
        const existingFile = await prisma.snippets_files.findUnique({
            where: { id: fileId }
        });

        if (!existingFile) {
            return res.status(404).json({
                code: 404,
                success: false,
                message: "File snippet tidak ditemukan"
            });
        }

        await prisma.snippets_files.delete({
            where: { id: fileId }
        });

        return res.status(200).json({
            code: 200,
            success: true,
            message: "File snippet berhasil dihapus"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            code: 500,
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        });
    }
};