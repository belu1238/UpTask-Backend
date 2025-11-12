import type { Request, Response, NextFunction } from "express";
import Task, { ITask } from "../models/Task";

declare global {
    namespace Express {
        interface Request {
            task: ITask
        }
    }
}
export async function taskExists(req: Request, res: Response, next: NextFunction) {
    try{
        const { taskId } = req.params
        const task = await Task.findById(taskId)       
        if(!task) {
                const error = new Error('Tarea no encontrada')
                res.status(404).json({error: error.message})
                return
            }
            req.task = task 
        next()
    }catch (error) {
        res.status(500).json({error: 'Hubo un error'})
    }
}

export function taskBelongsToProject(req: Request, res: Response, next: NextFunction) {
    if(req.task.project.toString() !== req.project.id.toString()) { // to string es para convertir el id a string 
                const error = new Error('Acción no Válida')
                res.status(404).json({error: error.message})
            }
    next()
}

export function hasAuthorization(req: Request, res: Response, next: NextFunction) {
    if(req.user.id.toString() !== req.project.manager.toString()){
        const error = new Error('Acción no Válida')
        res.status(404).json({error: error.message})
    }
    next()
}