import type { Request, Response } from "express";
import User from "../models/User";
import Project from "../models/Projects";
export class TeamMemberController {
    static getProjectTeam = async (req: Request, res: Response) => {
        const project = await Project.findById(req.project.id).populate({
            path: 'team',
            select: 'id name email'
        })

        res.json(project.team)

    }

    static findMemberByEmail = async (req: Request, res: Response) => {
        const { email } = req.body;

        // Encontrar el usuario 
        const user = await User.findOne({email}).select('id email name')
        if(!user){
            const error = new Error('Usuario no encontrado')
            res.status(404).json({error: error.message})
            return
        }

        res.json(user)
    }

    static addMemberById = async (req: Request, res: Response) => {
        const { id } = req.body;
        
        // Verificar si el usuario existe 
        const user = await User.findById(id).select('id')
        if(!user){
            const error = new Error('Usuario no encontrado')
            res.status(404).json({error: error.message})
            return
        }

        // Verificar si el usuario ya está en el equipo
        if(req.project.team.some(team => team.toString() === user.id.toString())) {
            const error = new Error('El usuario ya pertenece al equipo')
            res.status(409).json({error: error.message})
            return
        }

        req.project.team.push(user.id)
        await req.project.save()
        res.send('Usuario agregado correctamente al equipo')
    }

    static removeMemberById = async (req: Request, res: Response) => {
        const { userId } = req.params

        if(!req.project.team.some(team => team.toString() === userId)) { 
            const error = new Error('El usuario no pertenece al equipo')
            res.status(409).json({error: error.message})
            return
        }
        
        req.project.team = req.project.team.filter(teamMember => teamMember.toString() !== userId)
        await req.project.save()
    
        res.send('Usuario eliminado correctamente del equipo')
    }
}