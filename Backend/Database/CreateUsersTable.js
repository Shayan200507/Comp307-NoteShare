// Shayan Sheikh
// Matthew Bailet
// Samuel Kinyua
// Muhammed Taha Leghari
// shayan: questions/responses. matthew: Note. taha: Notification.
// Samuel: Bookmarks.
import {OpenDatabase} from "./OpenDatabase.js"

async function createUsersTable(){

    let db
    try{

        db = await OpenDatabase()

        await db.exec(`

            CREATE TABLE IF NOT EXISTS User (
            
            id INTEGER PRIMARY KEY  AUTOINCREMENT,
            email TEXT NOT NULL,
            password TEXT NOT NULL


            
            
            )
            
            
            
            `)


        console.log("User table initialized successfully!");

    }
    catch(error){
        console.log(error)
    }
    finally{
        if(db){
            await db.close()
        }
    }

}





async function createCourseTables() {
    const db = await OpenDatabase() 
    try {
        await db.exec(`
            PRAGMA foreign_keys = ON;

            CREATE TABLE IF NOT EXISTS Course (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                course_code TEXT NOT NULL UNIQUE
            );

            CREATE TABLE IF NOT EXISTS Subscription (
                user_id INTEGER NOT NULL,
                course_id INTEGER NOT NULL,

                PRIMARY KEY (user_id, course_id),

                FOREIGN KEY (user_id) REFERENCES User(id),
                FOREIGN KEY (course_id) REFERENCES Course(id)
            );
        `);

        console.log("Course tables created successfully");
    } finally {
        await db.close();
    }
}








async function createUploadsTable() {
    const db = await OpenDatabase() 
    try {
        await db.exec(`

            PRAGMA foreign_keys = ON;
            CREATE TABLE IF NOT EXISTS Note (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                course_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                filename TEXT NOT NULL,
                uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (user_id) REFERENCES User(id),
                FOREIGN KEY (course_id) REFERENCES Course(id)
            );
        `);

        console.log("Uploads Table created successfully");
    } finally {
        await db.close();
    }
}



async function createNotificationTable() {
    let db;

    try {
        db = await OpenDatabase();

        await db.exec(`
            PRAGMA foreign_keys = ON;

            CREATE TABLE IF NOT EXISTS Notification (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                note_id INTEGER NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (user_id) REFERENCES User(id),
                FOREIGN KEY (note_id) REFERENCES Note(id) ON DELETE CASCADE
            );
        `);

        console.log("Notification table created successfully");

    } catch (error) {
        console.error(error);
    } finally {
        if (db) {
            await db.close();
        }
    }
}

async function createQuestionsTable() {
    let db;

    try {
        db = await OpenDatabase();

        await db.exec(`
            PRAGMA foreign_keys = ON;

            CREATE TABLE IF NOT EXISTS Questions (
                id INTEGER PRIMARY KEY,
                user_id INTEGER,
                course_id INTEGER,
                title TEXT NOT NULL,
                body TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (user_id) REFERENCES User(id),
                FOREIGN KEY (course_id) REFERENCES Course(id)
            );
        `);

        console.log("Questions table created successfully");
    } catch (error) {
        console.error(error);
    } finally {
        if (db) await db.close();
    }
}

async function createBookmarksTable() {
    let db;

    try {
        db = await OpenDatabase();

        await db.exec(`
            PRAGMA foreign_keys = ON;

            CREATE TABLE IF NOT EXISTS Bookmarks (
                user_id INTEGER NOT NULL,
                note_id INTEGER NOT NULL,
                PRIMARY KEY (user_id, note_id),
                FOREIGN KEY (user_id) REFERENCES User(id),
                FOREIGN KEY (note_id) REFERENCES Note(id) ON DELETE CASCADE
            );
        `);

        console.log("Bookmarks table created successfully");
    } catch (error) {
        console.error(error);
    } finally {
        if (db) await db.close();
    }
}

async function createAnswersTable() {
    let db;

    try {
        db = await OpenDatabase();

        await db.exec(`
            PRAGMA foreign_keys = ON;

            CREATE TABLE IF NOT EXISTS Responses (
                id INTEGER PRIMARY KEY,
                question_id INTEGER,
                user_id INTEGER,
                body TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (question_id) REFERENCES Questions(id),
                FOREIGN KEY (user_id) REFERENCES User(id)
            );
        `);

        console.log("Answers table created successfully");
    } catch (error) {
        console.error(error);
    } finally {
        if (db) await db.close();
    }
}

