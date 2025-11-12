import { Router } from "express";
import { ProjectController } from "../controllers/ProjectController";
import { body, param } from "express-validator";
import { handleInputErrors } from "../middleware/validation";
import { TaskController } from "../controllers/TaskController";
import { validateProjectExists } from "../middleware/project";
import { hasAuthorization, taskBelongsToProject, taskExists } from "../middleware/task";
import { authenticate } from "../middleware/auth";
import { TeamMemberController } from "../controllers/TeamController";
import { NoteController } from "../controllers/NoteController";

const router = Router()

router.use(authenticate) // todas las rutas van a pasar por este middleware

router.post('/',
    body('projectName')
        .notEmpty().withMessage('El nombre del proyecto es obligatorio'),
    body('clientName')
        .notEmpty().withMessage('El nombre del cliente es obligatorio'),
    body('description')
        .notEmpty().withMessage('La descripción es obligatorio'),               
    handleInputErrors, 
    ProjectController.createProject
)
router.get('/', ProjectController.getAllProjects)

router.get('/:id', 
    param('id')
        .isMongoId().withMessage('Id No Valido'),
    handleInputErrors,
    ProjectController.getProjectById
)

router.param('projectId', validateProjectExists)// se va a validar primero esta linea y asi no repetimos el middleware

router.put('/:projectId', 
    param('projectId')
        .isMongoId().withMessage('Id No Valido'),
    body('projectName')
        .notEmpty().withMessage('El nombre del proyecto es obligatorio'),
    body('clientName')
        .notEmpty().withMessage('El nombre del cliente es obligatorio'),
    body('description')
        .notEmpty().withMessage('La descripción es obligatorio'),   
    handleInputErrors,
    hasAuthorization,
    ProjectController.updateProject
)

router.delete('/:projectId', 
    param('projectId')
        .isMongoId().withMessage('Id No Valido'),
    handleInputErrors,
    hasAuthorization,
    ProjectController.deleteProject
)

/** Routes for Task */
router.post('/:projectId/tasks', 
    body('name')
        .notEmpty().withMessage('El nombre de la Tarea es obligatorio'),
    body('description')
        .notEmpty().withMessage('La Descripción es obligatoria'),
        handleInputErrors,
    TaskController.createTask
)

router.get('/:projectId/tasks',
    TaskController.getAllTasks
)

router.param('taskId', taskExists)
router.param('taskId', taskBelongsToProject)

router.get('/:projectId/tasks/:taskId',
    param('taskId')
        .isMongoId().withMessage('Id No Valido'),
        handleInputErrors,
    TaskController.getTaskById
)

router.put('/:projectId/tasks/:taskId',
    param('taskId')
        .isMongoId().withMessage('Id No Valido'),
    body('name')
        .notEmpty().withMessage('El nombre de la Tarea es obligatorio'),
    body('description')
        .notEmpty().withMessage('La Descripción es obligatoria'),
        handleInputErrors,
    TaskController.updateTask
)

router.delete('/:projectId/tasks/:taskId',
    param('taskId')
        .isMongoId().withMessage('Id No Válido'),
        handleInputErrors,
    TaskController.deleteTask
)

router.post('/:projectId/tasks/:taskId/status',
    param('taskId')
        .isMongoId().withMessage('Id No Válido'),
        body('status')
        .notEmpty().withMessage('El estado de la Tarea es obligatorio'),
        handleInputErrors,
    TaskController.updateStatus
)

/** Routes for Team */
router.get('/:projectId/team',
    TeamMemberController.getProjectTeam
)

router.post('/:projectId/team/find',
    body('email')
        .isEmail().toLowerCase().withMessage('Email No Válido'),
        handleInputErrors,
        TeamMemberController.findMemberByEmail
)

router.post('/:projectId/team',
    body('id')
    .isMongoId().withMessage('Id No Válido'),
    handleInputErrors,
    TeamMemberController.addMemberById
)

router.delete('/:projectId/team/:userId',
    param('userId')
    .isMongoId().withMessage('Id No Válido'),
    handleInputErrors,
    TeamMemberController.removeMemberById
)

/** Routes for Notes */
router.post('/:projectId/tasks/:taskId/notes',
    body('content')
    .notEmpty().withMessage('El contenido de la nota es obligatorio'),
    handleInputErrors,
    NoteController.createNote
)

router.get('/:projectId/tasks/:taskId/notes',
    NoteController.getTaskNotes
)

router.delete('/:projectId/tasks/:taskId/notes/:noteId',
    param('noteId').isMongoId().withMessage('Id No Válido'),
    handleInputErrors,
    NoteController.deleteNote
)
export default router