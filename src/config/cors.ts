import { CorsOptions } from "cors";

export const CorsConfig: CorsOptions = {
    origin: function(origin, callback) {
        const whiteList = [process.env.FRONTEND_URL, undefined]
        if(whiteList.includes(origin)){
            callback(null, true)
        } else {
            callback(new Error('Error de Cors'))
        }
    }
}