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
  Alert,
  CircularProgress,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import VisibilityIcon from "@mui/icons-material/Visibility";
import axios from "axios";

function Report() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
          setErrorMsg("Not authenticated");
          return;
        }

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
        setErrorMsg("Failed to load campaigns");
        console.error(error);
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

  // 🔥 FIXED: open protected image/pdf correctly
  const openCampaignFile = async (campaignId) => {
    try {
      const accessToken = localStorage.getItem("accessToken");

      const res = await axios.get(
        `http://localhost:3000/api/v1/campaigns/${campaignId}/file`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          responseType: "blob", 
        }
      );

      const blob = res.data;
      const fileURL = URL.createObjectURL(blob);

      window.open(fileURL);

      // cleanup
      setTimeout(() => URL.revokeObjectURL(fileURL), 5000);
    } catch (error) {
      console.error("Failed to open file:", error);
      alert("Unable to open file");
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={600} mb={2}>
        Campaign Report
      </Typography>

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMsg}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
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
              {rows.length === 0 && (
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
                      <Tooltip title="View attachment">
                        <IconButton
                          size="small"
                          onClick={() => openCampaignFile(row._id)}
                        >
                          <VisibilityIcon />
                        </IconButton>
                      </Tooltip>
                    ) : (
                      "NA"
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

export default Report;
