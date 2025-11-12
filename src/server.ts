import express from "express";
import dotenv from "dotenv"
import { connectDB } from "./config/db";
import authRoutes from "./routes/authRoutes"
import projectRoutes from "./routes/projectRoutes"
import cors from "cors";
import { CorsConfig } from "./config/cors";
import morgan from "morgan";

dotenv.config()

// La llamo antes que inicie la app
connectDB()

const app = express()
app.use(cors(CorsConfig))

// Loggin 
app.use(morgan('dev'))

// Leer datos de formularios
app.use(express.json())

//Routes
app.use('/api/auth', authRoutes) 
app.use('/api/projects', projectRoutes) // se usa app use para que soporte el metodo get, post, put, delete

export default app