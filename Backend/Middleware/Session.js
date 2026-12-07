// Matthew Bailet
import { randomUUID } from "node:crypto";


let sessions = new Map();



function getSid(cookieHeader){


    if(!cookieHeader){
        return null
    }


    let parts = cookieHeader.split(";")


    for(let i = 0; i < parts.length; i++){

        let piece = parts[i].trim()
        let eq = piece.indexOf("=")

        if(eq === -1){
            continue
        }

        let name = piece.slice(0,eq)
        let value = piece.slice(eq + 1)

        if(name === "sid"){
            return value
        }

    }


    return null

}



export function sessionMiddleware(req,res,next){

    let sid = getSid(req.headers.cookie)
    req.sessionID = sid


    if(sid && sessions.has(sid)){
        req.session = sessions.get(sid)
    }
    else{
        req.session = {}
    }



    req.session.destroy = function(error){

        if(req.sessionID){
            sessions.delete(req.sessionID)
        }

        req.session = {}
        res.clearCookie("sid")

        if(error){
            error()
        }

    }


    let originalEnd = res.end.bind(res)

    res.end = function(){

        if(req.session && req.session.userId){

            let id = req.sessionID

            if(!id){
                id = randomUUID()
            }

            sessions.set(id, { userId: req.session.userId })

            if(!res.headersSent){
                res.cookie("sid", id, {
                    httpOnly: true,
                    sameSite: "lax",
                    path: "/"
                })
            }

        }

        return originalEnd.apply(this, arguments)

    }


    next()

}
