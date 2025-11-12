import type { Request, Response } from "express";
import Project from "../models/Projects";

export class ProjectController {

    static createProject = async (req: Request, res: Response) => {
        const project = new Project(req.body)

        // asigna un manager
        project.manager = req.user.id

        if(!req.body.projectName || !req.body.clientName || !req.body.description) {
                const error = new Error('Error al crear el proyecto')
                res.status(404).json({error: error.message})
                return
            }
        try {
            await project.save()
            res.send('Proyecto creado correctamente')
        } catch(error){
            console.log(error)
        }
    }

    static getAllProjects = async (req: Request, res: Response) => {
        try{
            const projects = await Project.find({
                $or: [
                    {manager: {$in: req.user.id}}, //esto es para que me traiga los proyectos donde el usuario sea manager
                    {team: {$in: req.user.id}} //esto es para que me traiga los proyectos donde el usuario sea parte del equipo
                ]
            })
            res.json(projects)
        } catch(error) {
            console.log(error)
        }
    }

    static getProjectById = async (req: Request, res: Response) => {
        const {id} = req.params
        try{
            const project = await Project.findById(id).populate('tasks')

            if(!project) {
                const error = new Error('Proyecto no encontrado')
                res.status(404).json({error: error.message})
                return
            }

            if(project.manager.toString() !== req.user.id.toString() && !project.team.includes(req.user.id)) { // si el usuario que quiere ver el proyecto no es el manager y no es parte del equipo
                const error = new Error('Acción no válida')
                res.status(404).json({error: error.message})
                return
            }
            res.json(project) // si es parte del equipo retorna el proyecto
        } catch(error) {
            console.log(error)
        }
    }

    static updateProject = async (req: Request, res: Response) => {
        try{
            req.project.projectName = req.body.projectName
            req.project.clientName = req.body.clientName
            req.project.description = req.body.description

            await req.project.save()
            res.send('Proyecto actualizado correctamente')
        } catch(error) {
            console.log(error)
        }
    }

    static deleteProject = async (req: Request, res: Response) => {
        try{
            await req.project.deleteOne()
            res.send('Proyecto eliminado correctamente')
        } catch(error) {
            console.log(error)
        }
    }
}