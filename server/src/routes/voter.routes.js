import express from "express";
import { uploadVoterCSV } from "../controller/voterUpload.controller.js";
import { uploadCSV } from "../middleware/uploadCSV.middleware.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
    addVoterRecord,
    getAllVoters,
    getVoterById,
    updateVoter,
    deleteVoter
} from "../controller/voter.controller.js";

const voterRouter = express.Router();


voterRouter.post(
    "/upload",
    protect,
    authorizeRoles("ADMIN"),
    uploadCSV.single("file"),
    uploadVoterCSV
);


voterRouter.post(
    "/addVoter",
    protect,
    authorizeRoles("ADMIN"),
    addVoterRecord
);


voterRouter.get(
    "/",
    protect,
    getAllVoters
);

voterRouter.get(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "USER"),
    getVoterById
);


voterRouter.put(
    "/:id",
    protect,
    authorizeRoles("ADMIN"),
    updateVoter
);


voterRouter.delete(
    "/:id",
    protect,
    authorizeRoles("ADMIN"),
    deleteVoter
);

export default voterRouter;
