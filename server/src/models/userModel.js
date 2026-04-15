    import mongoose from "mongoose";

    const userSchema = new mongoose.Schema(
    {
        name: {
        type: String,
        trim: true,
        },

        email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        },

        password: {
        type: String,
        required: true,
        select: false, // VERY important
        },

        role: {
        type: String,
        enum: ["ADMIN", "USER"],
        default: "USER",
        },

        isActive: {
        type: Boolean,
        default: true,
        },
    },
    { timestamps: true }
    );

    export default mongoose.models.User || mongoose.model("User", userSchema);
