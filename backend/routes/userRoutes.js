import express from "express"
import { getAllMembers, getDashboardStats, login, logout, register } from "../controllers/userControllers.js";
import { isAuthenticated } from "../middleware/isAuthenticated.js";


const router = express.Router()

//Routes

router.route("/register").post(register);
router.route("/login").post(login)
router.route("/logout").get(logout)


//Safe route
router.route("/allMembers").get(isAuthenticated,getAllMembers)
router.get("/dashboard",isAuthenticated,getDashboardStats)

export default router;