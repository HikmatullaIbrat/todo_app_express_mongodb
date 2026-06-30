const express = require("express");
const router = express.Router();

const { register, login, users, getUserById, updateUser, deleteUser
 } = require("../controllers/auth.controller");

router.post("/register", register);
router.post("/login", login);
router.get("/users", users); // to get all user api/auth/users
router.get("/users/:id", getUserById); // to get user by id api/auth/users/:id
router.patch("/users/:id", updateUser); // to update user by id api/auth/users/:id
router.put("/users/:id", updateUser); // to update user by id api/auth/users/:id
router.delete("/users/:id", deleteUser); // to delete user by id api/auth/users/:id


module.exports = router;