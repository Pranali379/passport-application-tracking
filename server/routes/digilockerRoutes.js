
const express = require("express");
const router = express.Router();

const {
  digiLockerCallback,
} = require("../controllers/digilockerController");

router.get("/callback", (req, res) => {
  res.status(405).json({
    success: false,
    message: "Use POST for the simulated DigiLocker callback.",
  });
});

router.post("/callback", digiLockerCallback);

module.exports = router;
