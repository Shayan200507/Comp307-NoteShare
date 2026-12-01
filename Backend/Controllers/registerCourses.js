// Shayan Sheikh
import { OpenDatabase } from "../Database/OpenDatabase.js";

export async function registerCourse(req, res) {
    const id = req.session.userId;
    const { courseId } = req.body ?? {};
    // proposed fix for SEC-23 (duplicate course subscription)
    if (!Number.isSafeInteger(Number(courseId)) || Number(courseId) < 1) {
        return res.status(400).json({ error: "Invalid course ID" });
    }
    let db;

    try {
        db = await OpenDatabase();

        const course = await db.get("SELECT id FROM Course WHERE id = ?", [courseId]);
        if (!course) return res.status(404).json({ error: "Course not found" });
        const existing = await db.get(
            "SELECT 1 FROM Subscription WHERE user_id = ? AND course_id = ?", [id, courseId]
        );
        if (existing) return res.status(409).json({ error: "Already subscribed to this course" });
        await db.run(`
            INSERT INTO Subscription (user_id, course_id)
            VALUES (?, ?);
        `, [id, courseId]);

        return res.status(201).json({
            message: "Successfully registered for course"
        });

    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT" || error.code?.startsWith("SQLITE_CONSTRAINT_")) {
            return res.status(409).json({ error: "Already subscribed to this course" });
        }
        return res.status(500).json({
            error: "Internal server error"
        });
    } finally {
        if (db) {
            await db.close();
        }
    }
}
