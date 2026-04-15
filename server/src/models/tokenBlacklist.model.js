import mongoose from "mongoose";

const tokenBlacklistSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true,
        index: true
    }
    ,
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 } // TTL index
    }
});

export default mongoose.model("TokenBlacklist", tokenBlacklistSchema);
