import mongoose from "mongoose";

const voterRecordSchema = new mongoose.Schema(
  {
    Page: {
      type: String,
      trim: true,
      index: true
    },

    Name: {
      type: String,
      trim: true,
      required: true,
      index: true
    },

    Relation_Type: {
      type: String,
      trim: true
    },

    Relation_Name: {
      type: String,
      trim: true
    },

    House_Number: {
      type: String,
      trim: true
    },

    Age: {
      type: Number,
      min: 0,
      index: true
    },

    Gender: {
      type: String,
      trim: true
    },

    Voter_ID: {
      type: String,
      trim: true,
      index: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    }
  },
  { timestamps: true }
);

export default mongoose.models.VoterRecord ||
  mongoose.model("VoterRecord", voterRecordSchema);
