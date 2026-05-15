const express =
require("express");

const router =
express.Router();

const {

  generatePDF

} = require(

  "../controllers/reportController"

);

router.get(
  "/pdf",
  generatePDF
);

module.exports =
router;