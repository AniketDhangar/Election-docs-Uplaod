import Campaign from "../models/campaignModel.js";
import cloudinary from "../config/cloudinary.js";
import fs from "fs";
import mongoose from "mongoose";

export const createCampaign = async (req, res) => {
  try {
    let uploadedFileUrl = null;

    // ✅ If file is present, upload to Cloudinary
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "campaign_uploads",
        resource_type: "auto", 
      });

      uploadedFileUrl = result.secure_url;

      fs.unlinkSync(req.file.path);
    }

    const campaign = await Campaign.create({
      name: req.body.name,
      description: req.body.description,
      type: req.body.type,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      status: req.body.status,
      uploadedFile: uploadedFileUrl, 
      createdBy: req.user.userId,
    });

    res.status(201).json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    console.error("Campaign create error:", error);
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


export const getCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({
      createdBy: req.user.userId,
      isActive: true,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: campaigns.length,
      data: campaigns,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch campaigns",
    });
  }
};

export const getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
      isActive: true,
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    res.status(200).json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid campaign id",
    });
  }
};

export const updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: req.user.userId,
        isActive: true,
      },
      req.body,
      { new: true, runValidators: true }
    );

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    res.status(200).json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: req.user.userId,
      },
      { isActive: false },
      { new: true }
    );

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Campaign deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid campaign id",
    });
  }
};




const getStatusCountByType = async (userId, type) => {
    const objectUserId = new mongoose.Types.ObjectId(userId); //
  const result = await Campaign.aggregate([
    {
      $match: {
        createdBy: objectUserId,
        type,
        isActive: true,
      },
    },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const stats = {
    pending: 0,
    in_progress: 0,
    sent: 0,
    failed: 0,
  };

  result.forEach((item) => {
    stats[item._id] = item.count;
  });

  return stats;
};

export const getEmailCampaignStats = async (req, res) => {
  try {
    const stats = await getStatusCountByType(
      req.user.userId,
      "email"
    );

    res.status(200).json({
      success: true,
      type: "email",
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch email campaign stats",
    });
  }
};


export const getWhatsappCampaignStats = async (req, res) => {
  try {
    const stats = await getStatusCountByType(
      req.user.userId,
      "whatsapp"
    );

    res.status(200).json({
      success: true,
      type: "whatsapp",
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch whatsapp campaign stats",
    });
  }
};


export const getSmsCampaignStats = async (req, res) => {
  try {
    const stats = await getStatusCountByType(
      req.user.userId,
      "sms"
    );

    res.status(200).json({
      success: true,
      type: "sms",
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch sms campaign stats",
    });
  }
};


export const getCampaignFileById = async (req, res) => {
  try {
    const { id } = req.params;

    const campaign = await Campaign.findOne({
      _id: id,
      // createdBy: req.user.userId,
      isActive: true,
    }).select("uploadedFile");

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    if (!campaign.uploadedFile) {
      return res.status(404).json({
        success: false,
        message: "No file attached to this campaign",
      });
    }

    res.status(200).json({
      success: true,
      fileUrl: campaign.uploadedFile,
    });
  } catch (error) {
    console.error("Get campaign file error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch campaign file",
    });
  }
};
