import { Request, Response } from "express";
import Note, {INote} from "../models/Note";
import { Types } from "mongoose";

type NoteParams = {
    noteId: Types.ObjectId
}
export class NoteController {

    static createNote = async(req: Request<{}, {}, INote>, res: Response) => {
        const { content } = req.body

        const note = new Note()
        note.content = content
        note.createdBy = req.user.id
        note.task = req.task.id

        req.task.notes.push(note.id) // agrego la nota a la tarea

        try {
            await Promise.allSettled([req.task.save(), note.save()]) // guardo la tarea y la nota
            res.send('Nota creada correctamente')
        } catch(error) {
            res.status(500).json({error: 'Hubo un error'})
        }
    }

    static getTaskNotes = async(req: Request, res: Response) => {
        try{
            const notes = await Note.find({task: req.task.id})
            res.json(notes)
        } catch(error) {
            res.status(500).json({error: 'Hubo un error'})
        }
    }

    static deleteNote = async(req: Request<NoteParams>, res: Response) => {
            const { noteId } = req.params
            const note = await Note.findById(noteId)

            if(!note) {
                const error = new Error('Nota no encontrada')
                res.status(404).json({error: error.message})
                return
            }

            if(note.createdBy.toString() !== req.user.id.toString()) { // si la persona que la creo es diferente a la persona que esta autenticada
                const error = new Error('Acción no válida')
                res.status(401).json({error: error.message})
                return
            }

            req.task.notes = req.task.notes.filter( note => note.toString() !== noteId.toString()) // elimino la nota de la tarea

            try {
                await Promise.allSettled([req.task.save(), note.deleteOne()]) // guardo la tarea y elimino la nota
                res.send('Nota eliminada correctamente')
            } catch(error) {
            res.status(500).json({error: 'Hubo un error'})
        }
    }
}