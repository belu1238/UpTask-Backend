import type {Request, Response} from 'express'
import Project from '../models/Projects'
import Task from '../models/Task'

export class TaskController {
    static createTask = async(req: Request, res: Response) =>{
        try{
            const task = new Task(req.body)
            task.project = req.project.id // agrego la tarea al proyecto
            req.project.tasks.push(task.id) // agrego la tarea al proyecto
            await Promise.allSettled([task.save(), req.project.save()]) // promise es para que se ejecute en paralelo
            res.send('Tarea creada correctamente')
        }catch(error) {
            console.log(error)
        }
    }

    static getAllTasks = async(req: Request, res: Response) =>{
        try{
            const tasks = await Task.find({project: req.project.id}).populate('project')
            res.json(tasks)
        }catch(error) {
            console.log(error)
        }
    }

    static getTaskById = async(req: Request, res: Response) =>{
        try{ 
            const task = await Task.findById(req.task.id)
                .populate({path: 'completedBy.user', select: 'id name email'})
                .populate({path: 'notes', populate: {path: 'createdBy', select: 'id name email'}}) // me trae las notas con el usuario que la creo     
            res.json(task)
        }catch(error) {
            console.log(error)
        }
    }

    static updateTask = async(req: Request, res: Response) =>{
        try{
            req.task.name = req.body.name
            req.task.description = req.body.description
            await req.task.save()
            res.send('Tarea actualizada correctamente')
        }catch(error) {
            console.log(error)
        }
    }

    static deleteTask = async(req: Request, res: Response) =>{
        try{
            req.project.tasks = req.project.tasks.filter(task => task.toString() !== req.task.id.toString()) 
            await Promise.allSettled([req.task.deleteOne(), req.project.save()])
            res.send('Tarea eliminada correctamente')
        }catch(error) {
            console.log(error)
        }
    }

    static updateStatus = async(req: Request, res: Response) =>{
        try{
            const { status } = req.body
            req.task.status = status

            const data = {
                user: req.user.id,
                status
            }
            req.task.completedBy.push(data)
            await req.task.save()
            res.send('Tarea Actualizada correctamente')
        }catch(error) {
            console.log(error)
        }
    }
}