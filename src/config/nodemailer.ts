import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config() // para que lea las variables de entorno

const config = () => {
    return {
        host: process.env.STPM_HOST,
        port: +process.env.STPM_PORT,
        auth: {
        user: process.env.STPM_USER,
        pass: process.env.STPM_PASS
    }
    }
}
export const transporter = nodemailer.createTransport(config());