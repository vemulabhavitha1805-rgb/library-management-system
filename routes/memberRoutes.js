const express = require("express");

const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");

const {
    getMembers,
    getMemberById,
    addMember,
    updateMember,
    deleteMember,
    searchMembers
} = require("../controllers/memberController");

router.use(verifyToken);

router.get("/", getMembers);

router.get("/search", searchMembers);

router.get("/:id", getMemberById);

router.post("/", addMember);

router.put("/:id", updateMember);

router.delete("/:id", deleteMember);

module.exports = router;
