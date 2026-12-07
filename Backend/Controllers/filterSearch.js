// Samuel Kinyua
import { OpenDatabase } from "../Database/OpenDatabase.js";

export async function filterSearch(req, res) {
    const { filter } = req.params;
    let db;

    try {
        db = await OpenDatabase();
        let notes;

        if (filter === 'most-bookmarks') {
            notes = await db.all(`
                SELECT n.*, c.course_code, COUNT(b.user_id) AS bookmark_count
                FROM Note n
                LEFT JOIN Course c ON c.id = n.course_id
                LEFT JOIN Bookmarks b ON b.note_id = n.id
                GROUP BY n.id
                ORDER BY bookmark_count DESC, n.uploaded_at DESC, n.id DESC
            `);
        } else if (filter === 'my-courses') {
            notes = await db.all(`
                SELECT n.*, c.course_code
                FROM Note n
                JOIN Course c ON c.id = n.course_id
                JOIN Subscription s ON s.course_id = n.course_id
                WHERE s.user_id = ?
                ORDER BY n.uploaded_at DESC, n.id DESC
            `, [req.session.userId]);
        } else {
            notes = await db.all(`
                SELECT n.*, c.course_code
                FROM Note n
                LEFT JOIN Course c ON c.id = n.course_id
                ORDER BY n.uploaded_at DESC, n.id DESC
            `);
        }

        return res.status(200).json(notes);
    } catch {
        return res.status(500).json({ error: "Unable to search notes" });
    } finally {
        if (db) await db.close();
    }
}
