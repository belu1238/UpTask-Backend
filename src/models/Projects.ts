import mongoose, { Schema, Document, PopulatedDoc, Types} from "mongoose";
import Task, { ITask } from "./Task";
import { IUser } from "./User";
import Note from "./Note";

// esto es para typescript
export interface IProject extends Document  { 
    projectName: string,
    clientName: string
    description: string,
    tasks: PopulatedDoc<ITask & Document>[] // esto hace que se pueda acceder a la informacion de las tareas
    manager: PopulatedDoc<IUser & Document> // esto hace que se pueda acceder a la informacion del usuario
    team: PopulatedDoc<IUser & Document>[]
}

// Esto es para moongose
const ProjectSchema: Schema = new Schema({
    projectName: {
        type: String,
        required: true,
        trim: true
    },
    clientName: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    tasks: [
        {
            type: Types.ObjectId,
            ref: 'Task'
        }
    ],
    manager: {
        type: Types.ObjectId,
        ref: 'User'
    },
    team: [
        {
            type: Types.ObjectId,
            ref: 'User'
        }
    ],
}, {timestamps: true}) 

// Middlewares para borrar las tareas al borrar el proyecto
ProjectSchema.pre('deleteOne', {document: true}, async function() {
    const projectId = this._id // accedo al id de la tarea
    if(!projectId) return // si no existe retorno sin hacer nada

    const tasks  = await Task.find({project: projectId}) // me trae todas las tareas del projecto que esten relacionadas con el
    // iterar sobre las tareas identificando sus notas
    for(const task of tasks) {
        await Note.deleteMany({task: task._id}) // elimino las notas de las tareas
    }
    await Task.deleteMany({project: projectId}) // borrar las notas
})

const Project = mongoose.model<IProject>('Project', ProjectSchema)
export default Project