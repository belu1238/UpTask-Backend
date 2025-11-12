import {Request, Response, NextFunction } from "express";
import { verify } from "jsonwebtoken";
import User, { IUser } from "../models/User";

declare global {
    namespace Express {
        interface Request {
            user?: IUser
        }
    }
}


export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    // esto es para validar el token
    const bearer = req.headers.authorization
    if(!bearer){
        const error = new Error('No autorizado')
        res.status(401).json({message: error.message})
        return
    }

    const[ , token] = bearer.split(' ') // esto devuelve el token solo

    try {
        const decoded = verify(token, process.env.JWT_SECRET)
        
        if(typeof decoded === 'object' && decoded.id){
            const user = await User.findById(decoded.id).select('-password')
            if(user) {
                req.user = user  // guardo el usuario en la req para usarlo despues
                next()
            } else {
                res.status(500).json({messasge: 'Token no valido'})
            }
        }

    } catch (error) {
        res.status(500).json({messasge: 'Token no valido'})
    }
}