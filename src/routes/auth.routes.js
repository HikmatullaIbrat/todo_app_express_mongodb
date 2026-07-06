const express = require("express");
const router = express.Router();


const auth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/auth.roles");
const { upload } = require("../utils/avatarUpload");
// const isOwner = require("../middleware/auth.isOwner");


const { register, login, users, getUserById, updateUser, deleteUser, updateUserRole, uploadAvatar,
 } = require("../controllers/auth.controller");



router.post("/register", register);
router.post("/login", login);
router.get("/users", auth, allowRoles("admin", "superadmin"), users); // to get all user api/auth/users
router.get("/users/:id", auth, getUserById); // to get user by id api/auth/users/:id
router.patch("/users/:id", auth, allowRoles("admin", "superadmin"), updateUser); // to update user by id api/auth/users/:id
router.patch("/users/:id/role", auth, allowRoles("superadmin"), updateUserRole); // to update user role by id api/auth/users/:id
// router.put("/users/:id", auth, allowRoles("superadmin"), updateUser); // to update user by id api/auth/users/:id
router.delete("/users/:id", auth, allowRoles("superadmin"), deleteUser); // to delete user by id api/auth/users/:id


module.exports = router;