import express from "express";
import {
    createCampaign,
    getCampaigns,
    getCampaignById,
    updateCampaign,
    deleteCampaign,
    getEmailCampaignStats,
    getWhatsappCampaignStats,
    getSmsCampaignStats,

    getCampaignFileById

} from "../controller/campaign.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { uploadAnyFile } from "../middleware/uploadAny.middleware.js";


const router = express.Router();

router.use(protect);

// router.post(
//   "/upload",
//   protect,
//   uploadAnyFile.single("file"),
//   uploadFileToCloudinary
// );


router.post("/create",
    protect,
    uploadAnyFile.single("file"),
    createCampaign
);
router.get("/",
    protect,

    getCampaigns
);
router.get("/:id",
    protect,

    getCampaignById
);
router.put("/:id",
    protect,
    updateCampaign
);
router.delete("/:id",
    protect,
    deleteCampaign
);



router.get("/stats/email", protect, getEmailCampaignStats);
router.get("/stats/whatsapp", protect, getWhatsappCampaignStats);
router.get("/stats/sms", protect, getSmsCampaignStats);
router.get(
    "/:id/file",
    // protect,
    getCampaignFileById
);

export default router;
