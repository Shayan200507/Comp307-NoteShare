// Shayan Sheikh
import { OpenDatabase } from "../Database/OpenDatabase.js";

export async function getBookmarkStatus(req, res) {
    const { noteId } = req.params;
    const userId = req.session.userId;

    let db;

    try {
        db = await OpenDatabase();

        const result = await db.get(
        `SELECT COUNT(*) AS bookmarkCount
        FROM Bookmarks
        WHERE note_id = ?`,
        [noteId]
        );

            const result2 = await db.get(
        `SELECT 1 FROM Bookmarks
        WHERE user_id = ? AND note_id = ?`,
        [userId, noteId]
        )   ;

        const isBookmarked = Boolean(result2);

            return res.status(200).json({
        bookmarkCount: result.bookmarkCount,
        isBookmarked: isBookmarked
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Unable to get status"
        });

    } finally {
        if (db) await db.close();
    }


}    
