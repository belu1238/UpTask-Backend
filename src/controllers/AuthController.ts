import type { Request, Response } from "express";
import User from "../models/User";
import { checkPassword, hashPassword } from "../utils/auth";
import Token from "../models/Token";
import { generateToken } from "../utils/token";
import { transporter } from "../config/nodemailer";
import { AuthEmail } from "../emails/AuthEmail";
import { generateJWT } from "../utils/jwt";
import { Types } from "mongoose";

export class AuthController {
    static createAccount = async(req: Request, res: Response) => {
        try {
            // consulta para saber si un usuario ya existe
            const { password, email } = req.body
            const userExists = await User.findOne({email}) // busca un usuario por el campo email
            if(userExists) {
                const error = new Error('El usuario ya esta registrado')
                res.status(409).json({error: error.message}) // 409 conflicto
                return
            }

            // Crea un usuario
            const user = new User(req.body)

            // Hash password
            user.password = await hashPassword(password)

            //Generar token
            const token = new Token() // instancia de la clase Token para generar el token
            token.token = generateToken()
            token.user = user.id // asigna el id del usuario al campo user del token

            // Enviar email de confirmacion
            AuthEmail.sendConfirmationEmail({
                email: user.email,
                name: user.name,
                token: token.token
            })

            await Promise.all([user.save(), token.save()]) 

            res.send('Cuenta creada correctamente, revise su email para confirmar')
        } catch(error) {
            res.status(500).json({error: 'Error en el servidor'})
        }
    }

    static confirmAccount = async(req: Request, res: Response) => {
        try{
            const { token } = req.body

            const tokenExists = await Token.findOne({token})
            
            if(!tokenExists) {
                const error = new Error('Token no valido')
                res.status(404).json({error: error.message})
                return
            }

            const user  = await User.findById(tokenExists.user)
            user.confirmed = true

            await Promise.allSettled([user.save(), tokenExists.deleteOne()])
            res.send('Cuenta confirmada correctamente')
        } catch(error) {
            res.status(500).json({error: 'Error en el servidor'})
        }
    }

    static login = async(req: Request, res: Response) => {
        try{
            const { email, password} = req.body
            const user = await User.findOne({email}) // busca un usuario por el campo email
            // si el usuario no existe
            if(!user) {
                const error = new Error('El usuario no existe')
                res.status(404).json({error: error.message})
                return
            }

            // si el usuario no esta confirmado
            if(!user.confirmed){
                const token = new Token() //instanciar y generar un nuevo token
                token.user = user.id //identificar que usuario esta solicitando el token
                token.token = generateToken() // generar el token
                await token.save()

                // Enviar email de confirmacion
                AuthEmail.sendConfirmationEmail({
                email: user.email,
                name: user.name,
                token: token.token
            })
                const error = new Error('Su cuenta no ha sido confirmada, revise su email para confirmar')
                res.status(401).json({error: error.message})
                return
            }
            
            //Revisar password
            const isPasswordCorrect = await checkPassword(password, user.password)
            if(!isPasswordCorrect){
                const error = new Error('Contraseña Incorrecto')
                res.status(401).json({error: error.message})
                return
            }

            const token = generateJWT({id: user._id as Types.ObjectId})
            res.send(token)

        } catch(error) {
            res.status(500).json({error: 'Error en el servidor'})
        }
    }

    static requestConfirmationCode = async(req: Request, res: Response) => {
        try {
            // consulta para saber si un usuario existe
            const { email } = req.body
            const user = await User.findOne({email}) // busca un usuario por el campo email
            if(!user) { // si el usuario no existe
                const error = new Error('El usuario no esta registrado')
                res.status(404).json({error: error.message}) // 404 usuario no encontrado
                return
            }

            // si el usuario ya esta confirmado
            if(user.confirmed){
                const error = new Error('El usuario ya esta confirmado')
                res.status(403).json({error: error.message}) 
                return
            }

            //Generar token
            const token = new Token() // instancia de la clase Token para generar el token
            token.token = generateToken()
            token.user = user.id // asigna el id del usuario al campo user del token

            // Enviar email de confirmacion
            AuthEmail.sendConfirmationEmail({
                email: user.email,
                name: user.name,
                token: token.token
            })

            await Promise.all([user.save(), token.save()]) 

            res.send('Se envió un nuevo token a su e-mail, revise su bandeja de entrada')
        } catch(error) {
            res.status(500).json({error: 'Error en el servidor'})
        }
    }

    static forgotPassword = async(req: Request, res: Response) => {
        try {
            // consulta para saber si un usuario existe
            const { email } = req.body
            const user = await User.findOne({email}) // busca un usuario por el campo email
            if(!user) { // si el usuario no existe
                const error = new Error('El usuario no esta registrado')
                res.status(404).json({error: error.message}) // 404 usuario no encontrado
                return
            }

            //Generar token
            const token = new Token() // instancia de la clase Token para generar el token
            token.token = generateToken()
            token.user = user.id // asigna el id del usuario al campo user del token
            await token.save()

            // Enviar email de confirmacion
            AuthEmail.sendPasswordResetToken({
                email: user.email,
                name: user.name,
                token: token.token
            })

            res.send('Hemos enviado un email con las instrucciones para reestablecer su contraseña')
        } catch(error) {
            res.status(500).json({error: 'Error en el servidor'})
        }
    }

    static validateToken = async(req: Request, res: Response) => {
        try{
            const { token } = req.body

            const tokenExists = await Token.findOne({token})
            
            if(!tokenExists) {
                const error = new Error('Token no valido')
                res.status(404).json({error: error.message})
                return
            }
            res.send('Token válido, define tu nueva contraseña')
        } catch(error) {
            res.status(500).json({error: 'Error en el servidor'})
        }
    }

    static updatePassword = async(req: Request, res: Response) => {
        try{
            const { token } = req.params 

            const tokenExists = await Token.findOne({token})
            
            if(!tokenExists) {
                const error = new Error('Token no valido')
                res.status(404).json({error: error.message})
                return
            }

            const user = await User.findById(tokenExists.user) // buscar el usuario asociado al token
            user.password = await hashPassword(req.body.password) // hashear la nueva contraseña

            await Promise.allSettled([user.save(), tokenExists.deleteOne()]) // guardar el usuario y eliminar el token
            res.send('La contraseña se ha modificado correctamente')
        } catch(error) {
            res.status(500).json({error: 'Error en el servidor'})
        }
    }

    static user = async(req: Request, res: Response) => {
        res.json(req.user) // esto lo unico que hace es mostrar la info del usuario que se guardo en la req en el middleware
        return 
    }

    static updateProfile = async(req: Request, res: Response) => {
        const { name, email } = req.body
        const userExists = await User.findOne({email})

        if(userExists && userExists._id.toString() !== req.user._id.toString()){ // si el usuario existe y el id del usuario encontrado es diferente al id del usuario que hace la peticion
            const error = new Error('El email ya esta en uso')
            res.status(409).json({error: error.message})
            return
        }

        req.user.name = name
        req.user.email = email

        try{
            await req.user.save()
            res.send('Perfil actualizado correctamente')
        } catch(error) {
            res.status(500).json({error: 'Hubo un error'})
        }
    }

    static updatePasswordProfile = async(req: Request, res: Response) => {
        const { current_password, password } = req.body
        const user = await User.findById(req.user._id)

        const isPasswordCorrect = await checkPassword(current_password, user.password)
        if(!isPasswordCorrect) {
            const error = new Error('La contraseña actual es incorrecta')
            res.status(401).json({error: error.message})
            return
        }

        try{
            user.password = await hashPassword(password)
            await user.save()
            res.send('Contraseña actualizada correctamente')
        } catch(error) {
            res.status(500).json({error: 'Hubo un error'})
        }
    }

    static checkPassword = async(req: Request, res: Response) => {
        const { password } = req.body
        const user = await User.findById(req.user._id)

        const isPasswordCorrect = await checkPassword(password, user.password)
        if(!isPasswordCorrect) {
            const error = new Error('La contraseña es incorrecta')
            res.status(401).json({error: error.message})
            return
        }

        res.send('La contraseña es correcta')
    }
}