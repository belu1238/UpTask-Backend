import mongoose, { Schema, Document, Types} from "mongoose";
import Note from "./Note";

const taskStatus = {
    PENDING: 'pending',
    ON_HOLD: 'onHold',
    IN_PROGRESS: 'inProgress',
    UNDER_REVIEW: 'underReview',
    COMPLETED: 'completed'
} as const // esto hace que pase a read only no se pueden modificar solo leer los valores

export type TaskStatus = typeof taskStatus[keyof typeof taskStatus]

export interface ITask extends Document  { 
    name: string
    description: string
    project: Types.ObjectId
    status: TaskStatus
    completedBy: {
        user: Types.ObjectId,
        status: TaskStatus
    }[]
    notes: Types.ObjectId[]
}

export const TaskSchema : Schema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    project: {
        type: Types.ObjectId,
        ref: 'Project', // referencia a la coleccion Project     
    },
    status: {
        type: String,
        enum: Object.values(taskStatus),
        default: taskStatus.PENDING
    },
    completedBy: [
        {
            user: {
                type: Types.ObjectId,
                ref: 'User',
                default: null
            },
            status: {
                type: String,
                enum: Object.values(taskStatus),
                default: taskStatus.PENDING
            }
        }
    ],
    notes: [
        {
            type: Types.ObjectId,
            ref: 'Note'
        }
    ]
}, {timestamps: true}) // para que se agreguen las fechas de creacion y actualizacion

// Middlewares
TaskSchema.pre('deleteOne', {document: true}, async function() {
    const taskId = this._id // accedo al id de la tarea
    if(!taskId) return // si no existe retorno sin hacer nada
    await Note.deleteMany({task: taskId}) // borrar las notas
})
const Task = mongoose.model<ITask>('Task', TaskSchema)
export default Task