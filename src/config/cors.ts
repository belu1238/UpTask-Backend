import { CorsOptions } from "cors";

export const CorsConfig: CorsOptions = {
    origin: function(origin, callback) {
        const whiteList = [process.env.FRONTEND_URL]
        if(process.argv[2] === '--api'){
            whiteList.push(undefined) // undefined porque las peticiones desde Postman no tienen origin
        }
        if(whiteList.includes(origin)){
            callback(null, true)
        } else {
            callback(new Error('Error de Cors'))
        }
    }
}