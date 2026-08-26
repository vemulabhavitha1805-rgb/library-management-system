const express = require("express");

const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");

const {
    getBorrowRecords,
    borrowBook,
    returnBook
} = require("../controllers/borrowController");

router.use(verifyToken);

router.get("/", getBorrowRecords);
router.post("/", borrowBook);

router.post("/return", returnBook);

module.exports = router;
