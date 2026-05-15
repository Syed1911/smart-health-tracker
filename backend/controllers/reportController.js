const PDFDocument =
require("pdfkit");

const HealthRecord =
require("../models/HealthRecord");

exports.generatePDF =
async (req, res) => {

  try {

    const token =
      req.query.token;

    if (!token) {

      return res.status(401).send(
        "No Token"
      );

    }

    const jwt =
      require("jsonwebtoken");

    const decoded =
      jwt.verify(

        token,

        process.env.JWT_SECRET

      );

    const records =
      await HealthRecord.find({

        userId:
          decoded.id

      });

    const doc =
      new PDFDocument();

    res.setHeader(

      "Content-Type",

      "application/pdf"

    );

    res.setHeader(

      "Content-Disposition",

      "attachment; filename=health-report.pdf"

    );

    doc.pipe(res);

    doc.fontSize(24)
    .text(
      "Smart Health Tracker",
      {
        align: "center"
      }
    );

    doc.moveDown();

    doc.fontSize(18)
    .text(
      "Health Report"
    );

    doc.moveDown();

    records.forEach((record, index) => {

      doc.fontSize(14)
      .text(

        `Record ${index + 1}`

      );

      doc.text(
        `Calories: ${record.calories}`
      );

      doc.text(
        `Sleep Hours: ${record.sleepHours}`
      );

      doc.text(
        `Steps: ${record.steps}`
      );

      doc.moveDown();

    });

    doc.end();

  } catch (error) {

    console.log(error);

    res.status(500).json(error);

  }
};