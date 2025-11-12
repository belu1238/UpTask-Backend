import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { handleInputErrors } from "../middleware/validation";
import { body, param } from "express-validator";
import { authenticate } from "../middleware/auth";

const router = Router()

router.post('/create-account',
    body('name')
        .notEmpty().withMessage('El nombre es obligatorio'),
    body('password')
        .isLength({min: 8}).withMessage('El Password es muy corto, minimo 8 caracteres'),
    body('password_confirmation').custom((value, {req}) => {
        if(value !== req.body.password){  // value es lo que ingresa el usuario y req se puede utilizar para comparar con otros campos
            throw new Error('Las contraseñas no coinciden')
        }
        return true 
    }),
    body('email')
        .isEmail().withMessage('E-mail no valido'),
    handleInputErrors,
    AuthController.createAccount
)

router.post('/confirm-account',
    body('token')
        .notEmpty().withMessage('El token no puede ir vacio'),
        handleInputErrors,
        AuthController.confirmAccount
)

router.post('/login',
    body('email')
        .isEmail().withMessage('E-mail no valido'),
    body('password')
        .notEmpty().withMessage('El Password es obligatorio'),    
        handleInputErrors,
        AuthController.login
)

router.post('/request-code',
    body('email')
        .isEmail().withMessage('E-mail no válido'),   
        handleInputErrors,
        AuthController.requestConfirmationCode
)

router.post('/forgot-password',
    body('email')
        .isEmail().withMessage('E-mail no válido'),   
        handleInputErrors,
        AuthController.forgotPassword
)

router.post('/validate-token',
    body('token')
        .notEmpty().withMessage('El token no puede ir vacio'),
        handleInputErrors,
        AuthController.validateToken
)

router.post('/update-password/:token',
    param('token')
        .isNumeric().withMessage('Token no valido'),
    body('password')
        .isLength({min: 8}).withMessage('El Password es muy corto, minimo 8 caracteres'),
    body('password_confirmation').custom((value, {req}) => {
        if(value !== req.body.password){  // value es lo que ingresa el usuario y req se puede utilizar para comparar con otros campos
            throw new Error('Las contraseñas no coinciden')
        }
        return true 
    }),
    handleInputErrors,
    AuthController.updatePassword
)

router.get('/user',
    authenticate,
    AuthController.user
)

/** Profile */
router.put('/profile',
    authenticate, 
    body('name')
        .notEmpty().withMessage('El nombre es obligatorio'),
    body('email')
        .isEmail().withMessage('E-mail no valido'),
    handleInputErrors,
    AuthController.updateProfile
)

router.post('/update-password', 
    authenticate,
    body('current_password')
        .notEmpty().withMessage('La contraseña actual no puede ir vacia'),
    body('password')
        .isLength({min: 8}).withMessage('El Password es muy corto, minimo 8 caracteres'),
    body('password_confirmation').custom((value, {req}) => {
        if(value !== req.body.password){  // value es lo que ingresa el usuario y req se puede utilizar para comparar con otros campos
            throw new Error('Las contraseñas no coinciden')
        }
        return true 
    }),
    handleInputErrors,
    AuthController.updatePasswordProfile
)

router.post('/check-password', 
    authenticate,
    body('password')
        .notEmpty().withMessage('La contraseña no puede ir vacia'),
    handleInputErrors,
    AuthController.checkPassword
)

export default router