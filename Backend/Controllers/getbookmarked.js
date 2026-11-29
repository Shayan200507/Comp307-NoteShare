// Shayan Sheikh
import { OpenDatabase } from "../Database/OpenDatabase.js";

export async function getBookmarked(req, res) {
    const userId = req.session.userId;
    let db;

    try {
        db = await OpenDatabase();
        const notes = await db.all(`
            SELECT n.id, n.user_id, n.course_id, n.title, n.description,
                   n.filename, n.uploaded_at, c.course_code
            FROM Bookmarks b
            JOIN Note n ON n.id = b.note_id
            LEFT JOIN Course c ON c.id = n.course_id
            WHERE b.user_id = ?
            ORDER BY n.uploaded_at DESC, n.id DESC;
        `, [userId]);

        return res.status(200).json(notes);
    } catch {
        return res.status(500).json({ error: "Unable to retrieve bookmarked notes" });
    } finally {
        if (db) await db.close();
    }
}
