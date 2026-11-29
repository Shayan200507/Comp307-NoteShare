// Shayan Sheikh
import { OpenDatabase } from "../Database/OpenDatabase.js";


export async function removeBookmark(req, res) {
    const { noteId } = req.params;
    const userId = req.session.userId;

    let db;

    try {
        db = await OpenDatabase();

        await db.run(
            `DELETE FROM Bookmarks
             WHERE user_id = ? AND note_id = ?`,
            [userId, noteId]
        );

        return res.status(200).json({
            message: "Bookmark removed successfully"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Unable to remove bookmark"
        });

    } finally {
        if (db) await db.close();
    }
}