import React, { useEffect, useState } from "react";
import { Box, Grid, Paper, Typography } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import HourglassBottomIcon from "@mui/icons-material/HourglassBottom";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ScheduleIcon from "@mui/icons-material/Schedule";

const DEFAULT_STATS = {
  sent: 0,
  in_progress: 0,
  pending: 0,
  failed: 0,
};

function ScheduleWP() {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const accessToken = localStorage.getItem("accessToken");
        if (!accessToken) {
          navigate("/login");
          return;
        }

        const res = await axios.get(
          "http://localhost:3000/api/v1/campaigns/stats/whatsapp",
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        setStats({
          sent: res.data?.data?.sent ?? 0,
          in_progress: res.data?.data?.in_progress ?? 0,
          pending: res.data?.data?.pending ?? 0,
          failed: res.data?.data?.failed ?? 0,
        });
        console.log("WhatsApp stats fetched:", res.data);
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("accessToken");
          navigate("/login");
        } else {
          console.error("WhatsApp stats fetch failed:", error);
        }
      }

    };

    fetchStats();
  }, [navigate]);

const cards = [
  {
    label: "Pending",
    value: stats.pending,
    icon: <ScheduleIcon />,
    color: "#6a1b9a",
    bg: "#f3e5f5",
  },
  {
    label: "Sent",
    value: stats.sent,
    icon: <SendIcon />,
    color: "#1565c0",
    bg: "#e3f2fd",
  },
  {
    label: "In Progress",
    value: stats.in_progress,
    icon: <HourglassBottomIcon />,
    color: "#ed6c02",
    bg: "#fff3e0",
  },
  {
    label: "Failed",
    value: stats.failed,
    icon: <ErrorOutlineIcon />,
    color: "#d32f2f",
    bg: "#fdecea",
  },
];


  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={600} mb={3}>
        WhatsApp Schedule Overview
      </Typography>

      <Grid container spacing={3}>
        {cards.map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item.label}>
            <Paper
              sx={{
                p: 2.5,
                height: 140,
                width: "200px",
                bgcolor: item.bg,
                borderRadius: 2,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                border: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: item.color }}>
                {item.icon}
                <Typography fontWeight={600}>{item.label}</Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <Typography
                  variant="h4"
                  fontWeight={700}
                  sx={{ color: item.color }}
                >
                  {String(item.value)}
                </Typography>
              </Box>

            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default ScheduleWP;
