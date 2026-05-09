import express from "express"
import { createProject, deleteProject, getAllProjects, getMyProjects, getProjectById, updateProject, updateProjectStatus } from "../controllers/projectControllers.js";
import { isAuthenticated } from "../middleware/isAuthenticated.js";

const router = express.Router()

//Routes

router.route("/create").post(isAuthenticated,createProject);
router.route("/all").get(isAuthenticated,getAllProjects)
router.route("/getMyTasks").get(isAuthenticated,getMyProjects)
router.route("/getById/:id").get(isAuthenticated,getProjectById)
router.route("/update/:id").put(isAuthenticated,updateProject)
router.route("/delete/:id").delete(isAuthenticated,deleteProject)
router.route("/updateStatus/:id").put(isAuthenticated,updateProjectStatus)
//Safe route


export default router;