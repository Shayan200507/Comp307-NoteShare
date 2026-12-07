// Shayan Sheikh
// Matthew Bailet
// shayan put the express app together (cors, routers, 404).
// Matthew hooked in the session middleware and made /Uploads login-only.
import express from "express"
import cors from "cors";
import {AuthHandler} from "./Routers/AuthRouter.js"
import {ContentHandler} from "./Routers/ContentRouter.js"
import { sessionMiddleware } from "./Middleware/Session.js"
import { LoginCheck } from "./Middleware/LoginCheck.js";
import path from "path"



const server = express()
const PORT = 8000

process.loadEnvFile();
server.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

server.use(express.json())

server.use(sessionMiddleware)

// PDFs require login
server.use("/Uploads", LoginCheck, express.static(
    path.join(import.meta.dirname, "Uploads")
));


server.use("/api/auth",AuthHandler)
server.use("/api/Content",ContentHandler)






server.use((req,res)=>{

  res.status(404).json({

     error: "request not found"

  })

})



server.listen(PORT,()=>{console.log(`Connected: ${PORT}`)}).on("error",(err) =>{
    console.log(`failed to start server: ${err}`)
})