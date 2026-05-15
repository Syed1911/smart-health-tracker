const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const { getAdminStats, getAllUsers, deleteUser, getAllHealthRecords, toggleAdminRole } = require("../controllers/adminController");

// All admin routes require both auth + admin role
router.use(authMiddleware, adminMiddleware);

router.get("/stats", getAdminStats);
router.get("/users", getAllUsers);
router.delete("/users/:userId", deleteUser);
router.put("/users/:userId/role", toggleAdminRole);
router.get("/records", getAllHealthRecords);

module.exports = router;
