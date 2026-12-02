// Shayan Sheikh
import { OpenDatabase } from "../Database/OpenDatabase.js";
import { open, unlink } from "node:fs/promises";

export async function notifyCourseUsers({ noteId, courseId, userId }) {
    const db = await OpenDatabase();

    try {
        await db.exec('BEGIN TRANSACTION');
        const users = await db.all(
            'SELECT user_id FROM Subscription WHERE course_id = ? AND user_id != ?',
            [courseId, userId]
        );

        for (const user of users) {
            await db.run(
                'INSERT INTO Notification (user_id, note_id) VALUES (?, ?)',
                [user.user_id, noteId]
            );
        }

        await db.exec('COMMIT');
    } catch (error) {
        await db.exec('ROLLBACK');
        throw error;
    } finally {
        await db.close();
    }
}






export async function uploadNote(req, res) {
    const userId = req.session.userId;
    const { courseId, title, description } = req.body ?? {};
    const filePath = req.file?.path;
    let saved = false;
    let db;

    try {
        // proposed fix for SEC-24 (missing PDF) and SEC-04 (blank upload fields)
        if (!req.file) {
            return res.status(400).json({ error: "Please select a PDF file" });
        }
        if (typeof title !== "string" || !title.trim() ||
            typeof description !== "string" || !description.trim() ||
            !Number.isSafeInteger(Number(courseId)) || Number(courseId) < 1) {
            return res.status(400).json({ error: "A valid course, title and description are required" });
        }

        // proposed fix for SEC-03 (PDF content validation)
        // MIME type is supplied by the client; check the PDF header on disk as well.
        const handle = await open(filePath, "r");
        let header;
        try {
            const bytes = Buffer.alloc(5);
            const result = await handle.read(bytes, 0, 5, 0);
            header = result.bytesRead === 5 ? bytes.toString("ascii") : "";
        } finally {
            await handle.close();
        }
        if (header !== "%PDF-") {
            return res.status(400).json({ error: "File contents are not a valid PDF" });
        }

        db = await OpenDatabase();
        // Only upload to a course the current user has subscribed to.
        const subscribed = await db.get(
            "SELECT 1 FROM Subscription WHERE user_id = ? AND course_id = ?",
            [userId, Number(courseId)]
        );
        if (!subscribed) {
            return res.status(403).json({ error: "Subscribe to the course before uploading" });
        }

        const filename = req.file.filename;
        const result = await db.run(`
            INSERT INTO Note
            (user_id, course_id, title, description, filename)
            VALUES (?, ?, ?, ?, ?);
        `, [userId, courseId, title.trim(), description.trim(), filename]);
        saved = true;

        // proposed fix for notification failure after a successful note upload
        // A notification error should not make a saved note look like a failed upload.
        try {
            await notifyCourseUsers({
                noteId: result.lastID,
                courseId,
                userId
            });
        } catch (error) {
            console.error(
                "Note uploaded, but notifications could not be created:",
                error
            );
        }

        return res.status(201).json({
            message: "Note uploaded successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Internal server error"
        });

    } finally {
        if (db) await db.close();
        // proposed fix for SEC-03/04/24 (remove invalid or failed upload files)
        if (filePath && !saved) {
            try { await unlink(filePath); } catch (error) {
                if (error.code !== "ENOENT") console.error(error);
            }
        }
    }
}

     

