import crypto from "crypto";
import { prisma } from "../lib/prisma.js";

export const createSnippet = async (req, res) => {
    const userId = Number(req.user.id); 
    const { title, description, framework, language } = req.body;

    if (!title || !description || !framework || !language) {
        return res.status(400).json({
            code: 400,
            success: false,
            message: "Ada field yang kosong!"
        });
    }

    try {
        const snippet = await prisma.snippets.create({
            data: {
                owner: userId,
                title: title,
                description: description,
                framework: framework,
                language: language,
            },
            include: {
                users: {
                    select: {
                        username: true,
                        email: true
                    }
                }
            }
        });

        return res.status(201).json({
            code: 201,
            success: true,
            message: "Snippet berhasil dibuat",
            data: snippet
        });
        
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            code: 500,
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message,
        });
    }
}

export const getSnippets = async (req, res) => {
    const userId = Number(req.user.id);
    
    // 1. Ambil query parameter dari URL (misal: ?framework=Tailwind&language=html)
    const { framework, language } = req.query;

    try {
        const snippets = await prisma.snippets.findMany({
            where: {
                owner: userId,
                // 2. Tambahkan filter kondisional. 
                // Jika frontend tidak mengirimkannya, filter ini otomatis diabaikan oleh Prisma.
                framework: framework ? framework : undefined,
                language: language ? language : undefined,
            }, 
            include: {
                _count: {
                    select: {
                        snippets_files: true
                    }
                }
            },
            // Opsional: urutkan dari yang di-pin lalu paling baru dibuat
            orderBy: [
                { is_pinned: 'desc' },
                { created_at: 'desc' }
            ]
        });

        return res.status(200).json({
            code: 200,
            success: true,
            message: "Snippets berhasil diambil",
            data: snippets
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            code: 500,
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message,
        });
    }
}

export const updateSnippet = async (req, res) => {
    const userId = Number(req.user.id);
    const { id } = req.params; // Mengambil ID snippet dari URL (misal: /api/snippets/:id)
    const { title, description, framework, language } = req.body;

    if (!title || !description || !framework || !language) {
        return res.status(400).json({
            code: 400,
            success: false,
            message: "Ada field yang kosong!"
        });
    }

    try {
        // 1. Cari snippet-nya dulu untuk memastikan kepemilikan
        const existingSnippet = await prisma.snippets.findUnique({
            where: { id: id }
        });

        if (!existingSnippet) {
            return res.status(404).json({
                code: 404,
                success: false,
                message: "Snippet tidak ditemukan"
            });
        }

        if (existingSnippet.owner !== userId) {
            return res.status(403).json({
                code: 403,
                success: false,
                message: "Kamu tidak berhak mengubah snippet ini!"
            });
        }

        // 3. Eksekusi update data
        const updatedSnippet = await prisma.snippets.update({
            where: { id: id },
            data: {
                title,
                description,
                framework,
                language
            }
        });

        return res.status(200).json({
            code: 200,
            success: true,
            message: "Snippet berhasil diperbarui",
            data: updatedSnippet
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

export const deleteSnippet = async (req, res) => {
    const userId = Number(req.user.id);
    const { id } = req.params; // Mengambil ID snippet dari URL

    try {
        // 1. Cari snippet-nya dulu
        const existingSnippet = await prisma.snippets.findUnique({
            where: { id: id }
        });

        if (!existingSnippet) {
            return res.status(404).json({
                code: 404,
                success: false,
                message: "Snippet tidak ditemukan"
            });
        }

        // 2. Proteksi: Cek apakah yang hapus adalah pemiliknya
        if (existingSnippet.owner !== userId) {
            return res.status(403).json({
                code: 403,
                success: false,
                message: "Kamu tidak berhak menghapus snippet ini!"
            });
        }

        // 3. Eksekusi hapus
        await prisma.snippets.delete({
            where: { id: id }
        });

        return res.status(200).json({
            code: 200,
            success: true,
            message: "Snippet beserta file di dalamnya berhasil dihapus"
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

export const getSnippetById = async (req,res) => {
    const snippetId = req.params.id;

    try {
        const snippet = await prisma.snippets.findUnique({
            where: { id: snippetId },
            include: {
                snippets_files: true,
                users: {
                    select: {
                        username: true,
                        email: true
                    }
                }
            }
        });

        return res.status(200).json({
            code:200,
            success:true,
            message:"Snippet berhasil diambil",
            data : snippet
        })
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            code: 500,
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        });
    }
}

export const togglePinSnippet = async (req, res) => {
    const userId = Number(req.user.id);
    const { id } = req.params;
    const requestedPinned = req.body?.is_pinned;

    try {
        const existingSnippet = await prisma.snippets.findUnique({
            where: { id: id }
        });

        if (!existingSnippet) {
            return res.status(404).json({
                code: 404,
                success: false,
                message: "Snippet tidak ditemukan"
            });
        }

        if (existingSnippet.owner !== userId) {
            return res.status(403).json({
                code: 403,
                success: false,
                message: "Kamu tidak berhak mengubah snippet ini!"
            });
        }

        const nextPinned =
            typeof requestedPinned === "boolean"
                ? requestedPinned
                : !existingSnippet.is_pinned;

        const updatedSnippet = await prisma.snippets.update({
            where: { id: id },
            data: { is_pinned: nextPinned }
        });

        return res.status(200).json({
            code: 200,
            success: true,
            message: nextPinned ? "Snippet berhasil di-pin" : "Snippet berhasil di-unpin",
            data: updatedSnippet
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
}

export const toggleShareSnippet = async (req, res) => {
    const userId = Number(req.user.id);
    const { id } = req.params;
    const requestedPublic = req.body?.is_public;

    try {
        const existingSnippet = await prisma.snippets.findUnique({
            where: { id: id }
        });

        if (!existingSnippet) {
            return res.status(404).json({
                code: 404,
                success: false,
                message: "Snippet tidak ditemukan"
            });
        }

        if (existingSnippet.owner !== userId) {
            return res.status(403).json({
                code: 403,
                success: false,
                message: "Kamu tidak berhak membagikan snippet ini!"
            });
        }

        const nextPublic =
            typeof requestedPublic === "boolean"
                ? requestedPublic
                : !existingSnippet.is_public;

        const nextShareId = nextPublic
            ? existingSnippet.share_id || crypto.randomBytes(12).toString("base64url")
            : existingSnippet.share_id;

        const updatedSnippet = await prisma.snippets.update({
            where: { id: id },
            data: {
                is_public: nextPublic,
                share_id: nextShareId
            }
        });

        return res.status(200).json({
            code: 200,
            success: true,
            message: nextPublic ? "Snippet berhasil dibagikan" : "Berbagi snippet dinonaktifkan",
            data: updatedSnippet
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
}

export const getSharedSnippet = async (req, res) => {
    const { shareId } = req.params;

    if (!shareId) {
        return res.status(400).json({
            code: 400,
            success: false,
            message: "Share ID tidak valid"
        });
    }

    try {
        const snippet = await prisma.snippets.findFirst({
            where: {
                share_id: shareId,
                is_public: true
            },
            select: {
                id: true,
                created_at: true,
                updated_at: true,
                title: true,
                description: true,
                framework: true,
                language: true,
                users: {
                    select: {
                        username: true
                    }
                },
                snippets_files: {
                    select: {
                        id: true,
                        filename: true,
                        language: true,
                        content: true,
                        created_at: true,
                        updated_at: true
                    },
                    orderBy: {
                        created_at: 'asc'
                    }
                }
            }
        });

        if (!snippet) {
            return res.status(404).json({
                code: 404,
                success: false,
                message: "Shared snippet tidak ditemukan atau sudah tidak publik"
            });
        }

        return res.status(200).json({
            code: 200,
            success: true,
            message: "Shared snippet berhasil diambil",
            data: snippet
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
}