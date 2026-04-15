import VoterRecord from "../models/voterRecord.js";

const safeNumber = (value) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
};

export const addVoterRecord = async (req, res) => {
    try {
        const createdBy = req.user?.userId;
        if (!createdBy) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const {
            Page,
            Name,
            Relation_Type,
            Relation_Name,
            House_Number,
            Age,
            Gender,
            Voter_ID
        } = req.body || {};

        /* ----------------- REQUIRED FIELDS ----------------- */
        if (!Name || !Voter_ID) {
            return res.status(400).json({
                message: "Name and Voter_ID are required"
            });
        }

        /* ----------------- CREATE RECORD ----------------- */
        const voter = await VoterRecord.create({
            Page: Page?.trim(),
            Name: Name.trim(),
            Relation_Type: Relation_Type?.trim(),
            Relation_Name: Relation_Name?.trim(),
            House_Number: House_Number?.trim(),
            Age: safeNumber(Age),
            Gender: Gender?.trim(),
            Voter_ID: Voter_ID.trim(),
            createdBy
        });

        return res.status(201).json({
            message: "Voter record added successfully",
            voter
        });

    } catch (error) {
        console.error("Add Voter Error:", error);
        return res.status(500).json({
            message: "Failed to add voter record"
        });
    }
};


export const getAllVoters = async (req, res) => {
    try {
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.max(Number(req.query.limit) || 20, 1);
        const search = req.query.search?.trim();

        const matchStage = search
            ? {
                $or: [
                    { Name: { $regex: search, $options: "i" } },
                    { Voter_ID: { $regex: search, $options: "i" } }
                ]
            }
            : {};

        const pipeline = [
            { $match: matchStage },

            {
                $facet: {
                    data: [
                        { $sort: { createdAt: -1 } },
                        { $skip: (page - 1) * limit },
                        { $limit: limit }
                    ],
                    total: [
                        { $count: "count" }
                    ]
                }
            },

            {
                $project: {
                    voters: "$data",
                    total: { $ifNull: [{ $arrayElemAt: ["$total.count", 0] }, 0] }
                }
            }
        ];

        const [result] = await VoterRecord.aggregate(pipeline);

        return res.status(200).json({
            page,
            limit,
            total: result.total,
            voters: result.voters
        });

    } catch (error) {
        console.error("Get Voters Error:", error);
        return res.status(500).json({
            message: "Failed to fetch voters"
        });
    }
};



import mongoose from "mongoose";

export const getVoterById = async (req, res) => {
    try {
        const voterId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(voterId)) {
            return res.status(400).json({
                message: "Invalid voter ID"
            });
        }

        const pipeline = [
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(voterId)
                }
            },
            { $limit: 1 }
        ];

        const voter = await VoterRecord.aggregate(pipeline);

        if (!voter.length) {
            return res.status(404).json({
                message: "Voter not found"
            });
        }

        return res.status(200).json(voter[0]);

    } catch (error) {
        console.error("Get Voter Error:", error);
        return res.status(500).json({
            message: "Failed to fetch voter"
        });
    }
};


export const updateVoter = async (req, res) => {
    try {
        const updatedVoter = await VoterRecord.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updatedVoter) {
            return res.status(404).json({
                message: "Voter not found"
            });
        }

        return res.status(200).json({
            message: "Voter updated successfully",
            voter: updatedVoter
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to update voter"
        });
    }
};


export const deleteVoter = async (req, res) => {
    try {
        const deleted = await VoterRecord.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                message: "Voter not found"
            });
        }

        return res.status(200).json({
            message: "Voter deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to delete voter"
        });
    }
};
