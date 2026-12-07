// Matthew Bailet
import { OpenDatabase } from "../Database/OpenDatabase.js";

export async function deleteNote(req, res) {
    const { noteId } = req.params;
    const userId = req.session.userId;
    let db;

    try {
        db = await OpenDatabase();
        const result = await db.run(
            `DELETE FROM Note WHERE id = ? AND user_id = ?`,
            [noteId, userId]
        );

        if (result.changes === 0) {
            return res.status(404).json({ error: "Note not found or not owned by you" });
        }

        return res.status(200).json({ message: "Note deleted successfully" });
    } catch {
        return res.status(500).json({ error: "Unable to delete note" });
    } finally {
        if (db) await db.close();
    }
}
