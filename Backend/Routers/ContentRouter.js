// Shayan Sheikh
// Matthew Bailet
// Samuel Kinyua
// Muhammed Taha Leghari
// Route list. upload/retrieve/delete = matthew, filter + dictionary = samuel,
// notifications + courses = taha, discussions = shayan.
import express from "express"
import { LoginCheck } from "../Middleware/LoginCheck.js"
import { registerCourse } from "../Controllers/registerCourses.js"
import { getUserCourse } from "../Controllers/getUserCourse.js"
import { getAllCourses } from "../Controllers/getAllCourses.js"
import { unregisterCourse } from "../Controllers/RemoveCourse.js"
import { uploadNote } from "../Controllers/UploadNotes.js"
import upload from "../Middleware/UploadMiddleware.js"
import multer from "multer"
import { getAllNotes } from "../Controllers/getAllNotes.js"
import { filterSearch } from "../Controllers/filterSearch.js"
import { RetrieveFile } from "../Controllers/RetrieveFile.js"
import { getUserNotifications } from "../Controllers/getUserNotifications.js"
import { DeleteNotifications } from "../Controllers/DeleteNotification.js"
import { getUserNotes } from "../Controllers/getUserNotes.js"
import { CreateQuestion } from "../Controllers/CreateQuestion.js"
import { CreateResponse } from "../Controllers/CreateResponse.js"
import { getCourseQuestions } from "../Controllers/getCourseQuestions.js"
import { getQuestionResponses } from "../Controllers/getQuestionResponses.js"
import { getQuestionDetails } from "../Controllers/getQuestiondetails.js"
import { checkDictionary } from "../Controllers/checkDictionary.js"
import { addBookmark } from "../Controllers/addBookmark.js"
import { removeBookmark } from "../Controllers/removeBookmark.js"
import { getBookmarkStatus } from "../Controllers/getBookmarkStatus.js"
import { getBookmarked } from "../Controllers/getbookmarked.js"
import { deleteNote } from "../Controllers/DeleteNotes.js"




export const ContentHandler = express.Router()

ContentHandler.post("/registerCourses", LoginCheck, registerCourse)
ContentHandler.get("/getUserCourse", LoginCheck, getUserCourse)
ContentHandler.get("/getAllCourses", LoginCheck, getAllCourses)
ContentHandler.delete("/removeCourses", LoginCheck, unregisterCourse)
function handleUpload(req, res, next) {
    upload.single("file")(req, res, (error) => {
        if (!error) return next();
        if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({ error: "PDF must be 25 MB or smaller" });
        }
        if (error.message === "Only PDFs allowed") {
            return res.status(400).json({ error: "Only PDF files are allowed" });
        }
        console.error(error);
        return res.status(400).json({ error: "Invalid upload request" });
    });
}
ContentHandler.post("/uploadNotes", LoginCheck, handleUpload, uploadNote)
ContentHandler.get("/getAllNotes", LoginCheck, getAllNotes)
ContentHandler.get("/filterSearch/:filter", LoginCheck, filterSearch)
ContentHandler.get("/filterSearch", LoginCheck, filterSearch)
ContentHandler.get("/getUserNotes", LoginCheck, getUserNotes)
ContentHandler.get("/retrieveFile/:noteId", LoginCheck, RetrieveFile)
ContentHandler.get("/getUserNotifications", LoginCheck, getUserNotifications)
ContentHandler.delete("/deleteNotification", LoginCheck, DeleteNotifications)
ContentHandler.post("/createQuestion", LoginCheck, CreateQuestion)
ContentHandler.post("/createResponse", LoginCheck, CreateResponse)
ContentHandler.get("/getCourseQuestions/:courseID", LoginCheck, getCourseQuestions)
ContentHandler.get("/getQuestionResponses/:QuestionID", LoginCheck, getQuestionResponses)
ContentHandler.get("/getQuestionDetails/:QuestionID", LoginCheck, getQuestionDetails)
ContentHandler.get("/checkDictionary/:word", LoginCheck, checkDictionary)
ContentHandler.post("/addBookmark/:noteId", LoginCheck, addBookmark)
ContentHandler.delete("/removeBookmark/:noteId", LoginCheck, removeBookmark)
ContentHandler.get("/getBookmarkStatus/:noteId", LoginCheck, getBookmarkStatus)
ContentHandler.get("/getBookmarked", LoginCheck, getBookmarked)
ContentHandler.delete("/deleteNote/:noteId", LoginCheck, deleteNote)


