import mongoose, { Schema, Document, Types} from "mongoose";

export interface IToken extends Document {
    token: string
    user: Types.ObjectId // almacenar referencia al usuario 
    createdAt: Date
}

const TokenSchema: Schema = new Schema({
    token: {
        type: String,
        required: true
    },
    user: {
        type: Types.ObjectId,
        ref: 'User' // referencia al modelo User
    },
    expiresAt: {
        type: Date,
        default: Date.now,
        expires: '10m'
    }
})

const Token = mongoose.model<IToken>('Token', TokenSchema)
export default Token