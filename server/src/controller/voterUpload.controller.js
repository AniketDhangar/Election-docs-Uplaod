import fs from "fs";
import csv from "csv-parser";
import VoterRecord from "../models/voterRecord.js";

const safeNumber = (value) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
};

export const uploadVoterCSV = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "CSV file is required" });
    }

    const createdBy = req.user?.userId;
    if (!createdBy) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const records = [];
    let totalRows = 0;
    let skippedRows = 0;

    try {
        fs.createReadStream(req.file.path)
            // ✅ DEFAULT CSV (comma separated)
            .pipe(csv())
            .on("data", (row) => {
                totalRows++;

                // REQUIRED FIELDS
                if (!row.Voter_ID || !row.Name) {
                    skippedRows++;
                    return;
                }

                records.push({
                    Page: row.Page?.trim(),
                    Name: row.Name?.trim(),
                    Relation_Type: row.Relation_Type?.trim(),
                    Relation_Name: row.Relation_Name?.trim(),
                    House_Number: row.House_Number?.trim(),
                    Age: safeNumber(row.Age),
                    Gender: row.Gender?.trim(),
                    Voter_ID: row.Voter_ID?.trim(),
                    createdBy
                });
            })
            .on("end", async () => {
                try {
                    const result = await VoterRecord.insertMany(records, {
                        ordered: false
                    });

                    fs.unlinkSync(req.file.path);

                    return res.status(201).json({
                        message: "CSV data imported successfully",
                        totalRows,
                        preparedRows: records.length,
                        insertedCount: result.length,
                        skippedRows
                    });

                } catch (dbError) {
                    fs.unlinkSync(req.file.path);
                    return res.status(500).json({
                        message: "Database error",
                        error: dbError.message
                    });
                }
            })
            .on("error", (err) => {
                fs.unlinkSync(req.file.path);
                return res.status(500).json({
                    message: "CSV parsing error",
                    error: err.message
                });
            });

    } catch (error) {
        return res.status(500).json({
            message: "CSV processing failed",
            error: error.message
        });
    }
};
