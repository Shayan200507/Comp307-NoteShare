// Shayan Sheikh
import { OpenDatabase } from "../Database/OpenDatabase.js";

export async function CreateResponse(req, res) {

    const id = req.session.userId;
    const { question_id, body } = req.body ?? {};

    // proposed fix for SEC-25 (blank discussion responses)
    if (typeof body !== "string" || !body.trim()) {
        return res.status(400).json({
            error: "Comment cannot be empty"
        });
    }

    if (!Number.isSafeInteger(Number(question_id)) || Number(question_id) < 1) {
        return res.status(400).json({
            error: "Invalid question ID"
        });
    }

    let db;

    try {
        db = await OpenDatabase();

        const question = await db.get("SELECT id FROM Questions WHERE id = ?", [question_id]);
        if (!question) return res.status(404).json({ error: "Question not found" });
        await db.run(
            `INSERT INTO Responses (question_id, user_id, body)
             VALUES (?, ?, ?)`,
            [question_id, id, body.trim()]
        );

        return res.status(201).json({
            message: "Response created successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Unable to create response"
        });

    } finally {
        if (db) await db.close();
    }
}





