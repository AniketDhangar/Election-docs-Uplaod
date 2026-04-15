import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import VisibilityIcon from "@mui/icons-material/Visibility";
import axios from "axios";

function Report() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const accessToken = localStorage.getItem("accessToken");

        const res = await axios.get(
          "http://localhost:3000/api/v1/campaigns",
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        setRows(res.data?.data || []);
      } catch (error) {
        console.error(
          "Campaign fetch failed:",
          error.response?.data || error.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "sent":
        return "success";
      case "in_progress":
        return "warning";
      case "failed":
        return "error";
      default:
        return "default";
    }
  };

  // 🔥 ONE source of truth: backend decides file URL
  const openCampaignFile = async (campaignId) => {
    try {
      const accessToken = localStorage.getItem("accessToken");

      const res = await axios.get(
        `http://localhost:3000/api/v1/campaigns/${campaignId}/file`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const fileUrl = res.data.fileUrl;
      console.log("File URL:", res.data.fileUrl);
      if (!fileUrl) {
        alert("No file attached to this campaign");
        return;
      }

      window.open(fileUrl, "_blank");
    } catch (error) {
      console.error(
        "Failed to open campaign file:",
        error.response?.data || error.message
      );
      alert("Unable to open file");
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={600} mb={2}>
        Campaign Report
      </Typography>

      <TableContainer component={Paper} elevation={1}>
        <Table>
          <TableHead sx={{ bgcolor: "#f5f5f5" }}>
            <TableRow>
              <TableCell><b>Sr. No</b></TableCell>
              <TableCell><b>Campaign Name</b></TableCell>
              <TableCell><b>Type</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Start Date</b></TableCell>
              <TableCell><b>End Date</b></TableCell>
              <TableCell><b>Created At</b></TableCell>
              <TableCell align="center"><b>Attachment</b></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {!loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No campaigns found
                </TableCell>
              </TableRow>
            )}

            {rows.map((row, index) => (
              <TableRow key={row._id} hover>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{row.name}</TableCell>

                <TableCell sx={{ textTransform: "capitalize" }}>
                  {row.type}
                </TableCell>

                <TableCell>
                  <Chip
                    label={row.status.replace("_", " ")}
                    color={getStatusColor(row.status)}
                    size="small"
                  />
                </TableCell>

                <TableCell>
                  {row.startDate
                    ? new Date(row.startDate).toLocaleDateString()
                    : "NA"}
                </TableCell>

                <TableCell>
                  {row.endDate
                    ? new Date(row.endDate).toLocaleDateString()
                    : "NA"}
                </TableCell>

                <TableCell>
                  {new Date(row.createdAt).toLocaleDateString()}
                </TableCell>

                <TableCell align="center">
                  {row.uploadedFile ? (
                    <Box sx={{ display: "flex", justifyContent: "center", gap: 1 }}>
                      {/* View */}
                      <Tooltip title="View document">
                        <IconButton
                          size="small"
                          onClick={() => openCampaignFile(row._id)}
                        >
                          <VisibilityIcon />
                        </IconButton>
                      </Tooltip>

                      {/* Download (same behavior, backend decides) */}
                      <Tooltip title="Download attachment">
                        <IconButton
                          size="small"
                          onClick={() => openCampaignFile(row._id)}
                        >
                          <DownloadIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  ) : (
                    "NA"
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default Report;
