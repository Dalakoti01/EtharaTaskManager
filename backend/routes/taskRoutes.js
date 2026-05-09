import express from "express"
import { isAuthenticated } from "../middleware/isAuthenticated.js";
import { createTask, deleteTask, getAllTasks, getMyTasks, getTaskById, updateTask, updateTaskStatus } from "../controllers/taskControllers.js";

const router = express.Router()

//Routes

router.route("/create").post(isAuthenticated,createTask);
router.route("/all").get(isAuthenticated,getAllTasks)
router.route("/getMyTasks").get(isAuthenticated,getMyTasks)
router.route("/getById/:id").get(isAuthenticated,getTaskById)
router.route("/update/:id").put(isAuthenticated,updateTask)
router.route("/delete/:id").delete(isAuthenticated,deleteTask)
router.route("/updateStatus/:id").put(isAuthenticated,updateTaskStatus)
//Safe route


export default router;