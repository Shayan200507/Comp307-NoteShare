// Shayan Sheikh
import { OpenDatabase } from "../Database/OpenDatabase.js";

export async function addBookmark(req, res) {
    const { noteId } = req.params;
    const userId = req.session.userId;
    // proposed fix for SEC-22 (nonexistent bookmark note)
    if (!Number.isSafeInteger(Number(noteId)) || Number(noteId) < 1) {
        return res.status(400).json({ error: "Invalid note ID" });
    }
    let db;

    try {
        db = await OpenDatabase();
        const note = await db.get("SELECT id FROM Note WHERE id = ?", [noteId]);
        if (!note) return res.status(404).json({ error: "Note not found" });
        await db.run(
            `INSERT INTO Bookmarks (user_id, note_id)
             VALUES (?, ?)
             ON CONFLICT(user_id, note_id) DO NOTHING`,
            [userId, noteId]
        );

        return res.status(201).json({
            message: "Bookmark added successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Unable to add bookmark"
        });
    } finally {
        if (db) await db.close();
    }
}
