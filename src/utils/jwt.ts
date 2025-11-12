import jwt from 'jsonwebtoken' // Nos permite crear y verificar tokens JWT
import { Types } from 'mongoose'
type UserPayload = {
    id: Types.ObjectId
}
export const generateJWT = (payload: UserPayload) => {
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: '180d'
    })
    return token
}