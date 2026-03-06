const express = require("express");

const { getAllUsers, createUser, getUserById, updateUser, deleteUser, loginUser, refreshAccessToken,logout, getCurrentUser } = require("../controllers/userController");

const { validateCreateUser, validateUpdateUser } = require("../middleware/userValidation");

const protect = require("../middleware/authMiddleware");

const ownerOrAdmin = require("../middleware/ownerOrAdmin");

const restrictTo = require("../middleware/roleMiddleware");

const { loginLimiter } = require("../middleware/rateLimiter");
const router = express.Router();

router.get("/", protect,restrictTo("admin"),getAllUsers);
 
// router.post("/",createUser);

router.post("/login", loginLimiter, loginUser);

router.post("/", validateCreateUser, createUser);

router.post("/refresh", refreshAccessToken);

router.post("/logout", logout); 

router.get("/me", protect, getCurrentUser);

router.get("/:id",protect, ownerOrAdmin, getUserById);

router.put("/:id",protect, ownerOrAdmin, validateUpdateUser, updateUser);

router.delete("/:id",protect, ownerOrAdmin,deleteUser);

module.exports = router;
