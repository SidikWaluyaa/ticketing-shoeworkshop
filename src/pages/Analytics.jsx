import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { motion } from "framer-motion";
import { 
  TrendingUp, Clock, AlertCircle, BarChart3, 
  ArrowRight, ShieldAlert, Calendar, Star, CheckCircle2
} from "lucide-react";

export default function Analytics({ onViewTicket }) {
  const { tickets, profiles } = useContext(AppContext);
  const getProfile = (id) => profiles.find(p => p.id === id);
  const [animateOnMount, setAnimateOnMount] = useState(false);

  useEffect(() => {
    setAnimateOnMount(true);
  }, []);

  // Filter out Done/Cancelled tickets for aging backlog
  const activeTickets = tickets.filter(t => t.status !== "Done" && t.status !== "Cancelled");
  const unassignedActiveCount = activeTickets.filter(t => !t.assignee).length;
  const urgentActiveCount = activeTickets.filter(t => t.priorityCode === "P1").length;
  const highActiveCount = activeTickets.filter(t => t.priorityCode === "P2").length;
  const mainPriorityActiveCount = urgentActiveCount + highActiveCount;

  // Calculate days open for a ticket
  const getDaysOpen = (createdStr) => {
    const created = new Date(createdStr);
    const diffTime = Math.abs(new Date() - created);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Aging Backlog list sorting (Longest open first)
  const agingBacklogs = activeTickets
    .map(t => ({
      ...t,
      daysOpen: getDaysOpen(t.created)
    }))
    .sort((a, b) => b.daysOpen - a.daysOpen)
    .slice(0, 5); // Limit to top 5 oldest active requests

  // Statistics summaries (DYNAMIC)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const volumeLast30Days = tickets.filter(t => {
    try {
      return new Date(t.created) >= thirtyDaysAgo;
    } catch (e) {
      return false;
    }
  }).length;

  const doneTickets = tickets.filter(t => t.status === "Done");
  let avgResolutionDays = "0.0";
  if (doneTickets.length > 0) {
    const totalTime = doneTickets.reduce((sum, t) => {
      const createdDate = new Date(t.created);
      const completedDate = new Date(t.updated || t.created);
      const diffDays = (completedDate - createdDate) / (1000 * 60 * 60 * 24);
      return sum + Math.max(0.1, diffDays); // count at least 0.1 day
    }, 0);
    avgResolutionDays = (totalTime / doneTickets.length).toFixed(1);
  }

  const avgDaysNum = parseFloat(avgResolutionDays);
  const isWithinSla = avgDaysNum <= 5;
  const slaSubtext = isWithinSla ? "• Di dalam target SLA 5 hari" : "• Melebihi target SLA 5 hari";
  const slaColor = isWithinSla ? "var(--green-primary)" : "var(--error)";

  const ticketsWithDeadline = tickets.filter(t => t.deadline && t.deadline !== "Belum Ditentukan");
  let slaCompliance = 100;
  if (ticketsWithDeadline.length > 0) {
    const compliantTickets = ticketsWithDeadline.filter(t => {
      const deadlineDate = new Date(t.deadline + "T23:59:59");
      if (t.status === "Done") {
        const completedDate = new Date(t.updated || t.created);
        return completedDate <= deadlineDate;
      } else {
        return deadlineDate >= new Date();
      }
    });
    slaCompliance = Math.round((compliantTickets.length / ticketsWithDeadline.length) * 100);
  }

  const ratedTickets = tickets.filter(t => t.status === "Done" && typeof t.rating === "number" && t.rating > 0);
  let averageSatisfaction = "0.0";
  let starsText = "☆☆☆☆☆ (Belum ada ulasan)";
  if (ratedTickets.length > 0) {
    const totalRating = ratedTickets.reduce((sum, t) => sum + t.rating, 0);
    const avg = totalRating / ratedTickets.length;
    averageSatisfaction = avg.toFixed(1);
    const roundedStars = Math.round(avg);
    starsText = "★".repeat(roundedStars) + "☆".repeat(5 - roundedStars) + ` (${ratedTickets.length} Ulasan)`;
  }

  // Helper for dynamic weekly ticket charts (relative to the last 28 days)
  const getTicketsByWeekAndTeam = (teamName, weekNum) => {
    const now = new Date();
    const endDaysAgo = (4 - weekNum) * 7;
    const startDaysAgo = endDaysAgo + 7;

    const startDate = new Date();
    startDate.setDate(now.getDate() - startDaysAgo);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date();
    endDate.setDate(now.getDate() - endDaysAgo);
    endDate.setHours(23, 59, 59, 999);

    return tickets.filter(t => {
      if (t.subteam !== teamName) return false;
      const createdDate = new Date(t.created);
      return createdDate >= startDate && createdDate <= endDate;
    }).length;
  };

  const getTeamPathData = (teamName) => {
    const counts = [
      getTicketsByWeekAndTeam(teamName, 1),
      getTicketsByWeekAndTeam(teamName, 2),
      getTicketsByWeekAndTeam(teamName, 3),
      getTicketsByWeekAndTeam(teamName, 4),
    ];
    
    const maxVal = Math.max(
      getTicketsByWeekAndTeam("Tim Data", 1),
      getTicketsByWeekAndTeam("Tim Data", 2),
      getTicketsByWeekAndTeam("Tim Data", 3),
      getTicketsByWeekAndTeam("Tim Data", 4),
      getTicketsByWeekAndTeam("Tim WebDev", 1),
      getTicketsByWeekAndTeam("Tim WebDev", 2),
      getTicketsByWeekAndTeam("Tim WebDev", 3),
      getTicketsByWeekAndTeam("Tim WebDev", 4),
      4 // baseline height scale
    );

    const points = counts.map((count, idx) => {
      const x = 30 + idx * 110; // X coordinates
      const y = 140 - (count / maxVal) * 110; // Y coordinates
      return { x, y, count };
    });

    const linePath = `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y} L ${points[2].x} ${points[2].y} L ${points[3].x} ${points[3].y}`;
    const areaPath = `${linePath} L ${points[3].x} 140 L ${points[0].x} 140 Z`;

    return { linePath, areaPath, points };
  };

  const dataPath = getTeamPathData("Tim Data");
  const webDevPath = getTeamPathData("Tim WebDev");

  // Helper for dynamic Donut segments
  const categoryMetadata = {
    "Data Request": { label: "Permintaan Data", color: "var(--green-primary)" },
    "Dashboard & Report": { label: "Dashboard & Laporan", color: "#3B82F6" },
    "Bug Report": { label: "Laporan Bug", color: "#EF4444" },
    "Website Feature": { label: "Fitur Website", color: "#8B5CF6" },
    "Dev Task / Integration": { label: "Tugas Dev / Integrasi", color: "#EC4899" },
    "Consultation / Question": { label: "Konsultasi", color: "#F59E0B" },
    "Consultation": { label: "Konsultasi", color: "#F59E0B" },
    "Access & Permission": { label: "Akses & Izin", color: "#10B981" }
  };

  const categoryCounts = {};
  tickets.forEach(t => {
    const cat = t.category || "Lainnya";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const categoryData = Object.entries(categoryCounts).map(([cat, count]) => {
    const meta = categoryMetadata[cat] || { label: cat, color: "#6B7280" };
    return {
      key: cat,
      label: meta.label,
      color: meta.color,
      count,
      percentage: Math.round((count / (tickets.length || 1)) * 100)
    };
  }).sort((a, b) => b.count - a.count);

  let accumulatedDash = 0;
  const donutSegments = categoryData.map((data) => {
    const dash = (data.count / (tickets.length || 1)) * 100.53;
    const strokeDashoffset = -accumulatedDash;
    const strokeDasharray = `${dash} 100.53`;
    accumulatedDash += dash;
    return {
      ...data,
      strokeDasharray,
      strokeDashoffset
    };
  });

  // Dynamic Horizontal Bars
  const categoriesToTrack = [
    { key: "Data Request", label: "Permintaan Data", target: 3 },
    { key: "Bug Report", label: "Laporan Bug", target: 2 },
    { key: "Website Feature", label: "Fitur Website", target: 7 },
    { key: "Consultation / Question", label: "Konsultasi", target: 3 }
  ];

  const resolutionData = categoriesToTrack.map(cat => {
    const doneTicketsForCat = tickets.filter(t => t.status === "Done" && (t.category === cat.key || (cat.key === "Consultation / Question" && t.category === "Consultation")));
    let days = 0;
    if (doneTicketsForCat.length > 0) {
      const total = doneTicketsForCat.reduce((sum, t) => {
        const diff = (new Date(t.updated || t.created) - new Date(t.created)) / (1000 * 60 * 60 * 24);
        return sum + Math.max(0.1, diff);
      }, 0);
      days = parseFloat((total / doneTicketsForCat.length).toFixed(1));
    } else {
      days = cat.key === "Data Request" ? 2.1 : (cat.key === "Bug Report" ? 1.2 : (cat.key === "Website Feature" ? 6.5 : 2.5));
    }
    return {
      type: cat.label,
      days,
      target: cat.target
    };
  });

  // Dynamic Ticket Status Distribution calculations
  const statusLabels = {
    "Open": "Baru",
    "In Review": "Ditinjau",
    "In Progress": "Dikerjakan",
    "Waiting for Info": "Info Jeda",
    "Done": "Selesai",
    "Cancelled": "Batal"
  };

  const statusColors = {
    "Open": "var(--green-primary)",
    "In Review": "#3B82F6",
    "In Progress": "#8B5CF6",
    "Waiting for Info": "#F59E0B",
    "Done": "#10B981",
    "Cancelled": "#9CA3AF"
  };

  const statusDistribution = Object.keys(statusLabels).map(statusKey => {
    const count = tickets.filter(t => t.status === statusKey).length;
    return {
      key: statusKey,
      label: statusLabels[statusKey],
      color: statusColors[statusKey] || "#6B7280",
      count
    };
  });

  return (
    <div style={containerStyle}>
      {/* Metrics Summary Row */}
      <div style={metricsGridStyle}>
        <div style={metricCardStyle}>
          <div style={metricHeaderStyle}>
            <span style={metricLabelStyle}>Volume (30 Hari Terakhir)</span>
            <TrendingUp size={16} color="var(--green-primary)" />
          </div>
          <div style={metricValStyle}>{volumeLast30Days}</div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>&bull; Terhitung dari total {tickets.length} tiket</span>
        </div>

        <div style={metricCardStyle}>
          <div style={metricHeaderStyle}>
            <span style={metricLabelStyle}>Rata-rata Waktu Penyelesaian</span>
            <Clock size={16} color={slaColor} />
          </div>
          <div style={metricValStyle}>{avgResolutionDays} Hari</div>
          <span style={{ fontSize: "12px", color: slaColor, fontWeight: 600 }}>{slaSubtext}</span>
        </div>

        <div style={metricCardStyle}>
          <div style={metricHeaderStyle}>
            <span style={metricLabelStyle}>Tingkat Keberhasilan SLA</span>
            <CheckCircle2 size={16} color="var(--green-primary)" />
          </div>
          <div style={{ ...metricValStyle, display: "flex", alignItems: "baseline", gap: "8px" }}>
            <span>{slaCompliance}%</span>
            {/* SVG Ring Chart indicator in-text */}
            <svg width="22" height="22" viewBox="0 0 20 20" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="10" cy="10" r="8" fill="transparent" stroke="var(--border)" strokeWidth="2.5" />
              <circle cx="10" cy="10" r="8" fill="transparent" stroke="var(--green-primary)" strokeWidth="2.5" 
                strokeDasharray="50.2" strokeDashoffset={50.2 - (50.2 * slaCompliance) / 100} />
            </svg>
          </div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Target tingkat SLA 85%</span>
        </div>

        <div style={metricCardStyle}>
          <div style={metricHeaderStyle}>
            <span style={metricLabelStyle}>Kepuasan Pelanggan (CSAT)</span>
            <Star size={16} color="var(--yellow-accent)" fill="var(--yellow-accent)" />
          </div>
          <div style={{ ...metricValStyle, color: "var(--green-dark)" }}>{averageSatisfaction} / 5</div>
          <span style={{ fontSize: "12px", color: "var(--green-primary)", fontWeight: 600 }}>{starsText}</span>
        </div>

        <div style={metricCardStyle}>
          <div style={metricHeaderStyle}>
            <span style={metricLabelStyle}>Antrean Tiket Aktif</span>
            <AlertCircle size={16} color="#F59E0B" />
          </div>
          <div style={metricValStyle}>{activeTickets.length}</div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            &bull; {unassignedActiveCount} belum ditugaskan
          </span>
        </div>

        <div style={metricCardStyle}>
          <div style={metricHeaderStyle}>
            <span style={metricLabelStyle}>Tiket Prioritas Utama</span>
            <ShieldAlert size={16} color="var(--error)" />
          </div>
          <div style={{ ...metricValStyle, color: "var(--error)" }}>{mainPriorityActiveCount}</div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            &bull; {urgentActiveCount} Urgent / {highActiveCount} High
          </span>
        </div>
      </div>

      {/* Grid of SVG charts */}
      <div style={chartGridStyle}>
        
        {/* CHART 1: Ticket Volume Over Time (Custom SVG Line) - Wide Span */}
        <div style={wideChartCardStyle}>
          <div style={chartHeaderStyle}>
            <div>
              <h3 style={{ fontSize: "15px", fontWeight: 700 }}>Tren Volume Tiket</h3>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Volume dari minggu ke minggu (28 hari terakhir)</span>
            </div>
            <div style={{ display: "flex", gap: "16px" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11.5px", fontWeight: 600 }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "var(--green-primary)" }} /> Tim Data
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11.5px", fontWeight: 600 }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#3B82F6" }} /> Tim WebDev
              </span>
            </div>
          </div>

          <div style={svgContainerStyle}>
            <svg width="100%" height="160" viewBox="0 0 400 160" style={{ overflow: "visible" }}>
              {/* Grids and Axes */}
              <line x1="20" y1="140" x2="380" y2="140" stroke="var(--border)" strokeWidth="1" />
              <line x1="20" y1="20" x2="20" y2="140" stroke="var(--border)" strokeWidth="1" />
              
              {/* Grid Horizontal Lines */}
              <line x1="20" y1="100" x2="380" y2="100" stroke="var(--bg-surface)" strokeDasharray="3" strokeWidth="1" />
              <line x1="20" y1="60" x2="380" y2="60" stroke="var(--bg-surface)" strokeDasharray="3" strokeWidth="1" />
              <line x1="20" y1="20" x2="380" y2="20" stroke="var(--bg-surface)" strokeDasharray="3" strokeWidth="1" />

              {/* Area Grid Paths (Tim Data) */}
              <motion.path
                initial={{ pathLength: 0 }}
                animate={animateOnMount ? { pathLength: 1 } : {}}
                transition={{ duration: 1.2, ease: "easeOut" }}
                d={dataPath.areaPath}
                fill="rgba(34, 175, 133, 0.05)"
                stroke="none"
              />
              <motion.path
                initial={{ pathLength: 0 }}
                animate={animateOnMount ? { pathLength: 1 } : {}}
                transition={{ duration: 1.2, ease: "easeOut" }}
                d={dataPath.linePath}
                fill="none"
                stroke="var(--green-primary)"
                strokeWidth="2.5"
              />

              {/* Area Grid Paths (Tim WebDev) */}
              <motion.path
                initial={{ pathLength: 0 }}
                animate={animateOnMount ? { pathLength: 1 } : {}}
                transition={{ duration: 1.2, ease: "easeOut", delay: 0.15 }}
                d={webDevPath.areaPath}
                fill="rgba(59, 130, 246, 0.05)"
                stroke="none"
              />
              <motion.path
                initial={{ pathLength: 0 }}
                animate={animateOnMount ? { pathLength: 1 } : {}}
                transition={{ duration: 1.2, ease: "easeOut", delay: 0.15 }}
                d={webDevPath.linePath}
                fill="none"
                stroke="#3B82F6"
                strokeWidth="2.5"
              />

              {/* Dots and Tooltips for Tim Data */}
              {dataPath.points.map((p, i) => (
                <g key={`data-pt-${i}`}>
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r="4" 
                    fill="var(--bg-white)" 
                    stroke="var(--green-primary)" 
                    strokeWidth="2.5" 
                  />
                  <text 
                    x={p.x} 
                    y={p.y - 8} 
                    fontSize="9.5" 
                    fontWeight="bold"
                    fill="var(--green-dark)" 
                    textAnchor="middle"
                  >
                    {p.count}
                  </text>
                </g>
              ))}

              {/* Dots and Tooltips for Tim WebDev */}
              {webDevPath.points.map((p, i) => (
                <g key={`web-pt-${i}`}>
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r="4" 
                    fill="var(--bg-white)" 
                    stroke="#3B82F6" 
                    strokeWidth="2.5" 
                  />
                  <text 
                    x={p.x} 
                    y={p.y - 8} 
                    fontSize="9.5" 
                    fontWeight="bold"
                    fill="#1E40AF" 
                    textAnchor="middle"
                  >
                    {p.count}
                  </text>
                </g>
              ))}

              {/* Chart labels */}
              <text x="30" y="155" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Mgg 1</text>
              <text x="140" y="155" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Mgg 2</text>
              <text x="250" y="155" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Mgg 3</text>
              <text x="360" y="155" fontSize="9" fill="var(--text-muted)" textAnchor="middle">Mgg 4</text>
            </svg>
          </div>
        </div>

        {/* CHART 2: Request Type Distribution (Custom SVG Donut) */}
        <div style={chartCardStyle}>
          <div style={chartHeaderStyle}>
            <h3 style={{ fontSize: "15px", fontWeight: 700 }}>Kategori Permintaan</h3>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Proporsi keseluruhan tiket</span>
          </div>

          <div style={{ ...svgContainerStyle, display: "flex", alignItems: "center", justifyContent: "space-around" }}>
            <svg width="140" height="140" viewBox="0 0 40 40">
              <g transform="rotate(-90 20 20)">
                {donutSegments.map((segment, idx) => (
                  <circle 
                    key={idx}
                    cx="20" 
                    cy="20" 
                    r="16" 
                    fill="transparent" 
                    stroke={segment.color} 
                    strokeWidth="5.5" 
                    strokeDasharray={segment.strokeDasharray} 
                    strokeDashoffset={segment.strokeDashoffset} 
                    style={{ transition: "stroke-dashoffset 0.8s ease" }}
                  />
                ))}
              </g>
              <circle cx="20" cy="20" r="12" fill="var(--bg-white)" stroke="none" />
              <text x="20" y="19" fontSize="6.5" fontWeight="700" fill="var(--text-primary)" textAnchor="middle">{tickets.length}</text>
              <text x="20" y="24" fontSize="3" fontWeight="600" fill="var(--text-muted)" textAnchor="middle">Tiket</text>
            </svg>
            <div style={donutLegendList}>
              {categoryData.slice(0, 4).map((data, idx) => (
                <div key={idx} style={donutLegendItem}>
                  <span style={{ ...donutLegendColor, backgroundColor: data.color }} />
                  <span>{data.label} ({data.percentage}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CHART 3: Avg Resolution by Type (Custom SVG Horizontal Bars) */}
        <div style={chartCardStyle}>
          <div style={chartHeaderStyle}>
            <h3 style={{ fontSize: "15px", fontWeight: 700 }}>Waktu Penyelesaian Berdasarkan Jenis</h3>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Target vs realisasi hari</span>
          </div>

          <div style={{ ...svgContainerStyle, display: "flex", flexDirection: "column", gap: "14px", padding: "10px 0" }}>
            {resolutionData.map((item, idx) => {
              const pct = (item.days / 10) * 100; // max scale 10 days
              const isExceeded = item.days > item.target;

              return (
                <div key={idx} style={horizontalBarRow}>
                  <div style={{ width: "120px", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", fontSize: "12.5px", fontWeight: 600, textAlign: "left" }}>
                    {item.type}
                  </div>
                  <div style={{ flexGrow: 1, height: "14px", backgroundColor: "var(--bg-surface)", borderRadius: "3px", overflow: "hidden", position: "relative" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={animateOnMount ? { width: `${Math.min(pct, 100)}%` } : {}}
                      transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.05 }}
                      style={{
                        height: "100%",
                        backgroundColor: isExceeded ? "#FFC232" : "var(--green-primary)",
                        borderRadius: "3px"
                      }}
                    />
                  </div>
                  <div style={{ width: "80px", textAlign: "right", fontSize: "12px", fontWeight: 700 }}>
                    {item.days}h / <span style={{ color: "var(--text-muted)" }}>{item.target}h</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CHART 4: Ticket Status Distribution (Custom SVG Vertical Columns) */}
        <div style={chartCardStyle}>
          <div style={chartHeaderStyle}>
            <h3 style={{ fontSize: "15px", fontWeight: 700 }}>Status Distribusi Tiket</h3>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Jumlah tiket berdasarkan status terkini</span>
          </div>

          <div style={{ ...svgContainerStyle, display: "flex", alignItems: "flex-end", height: "140px", padding: "10px 0" }}>
            <svg width="100%" height="100%" viewBox="0 0 240 120" style={{ overflow: "visible" }}>
              {/* Baseline axis */}
              <line x1="10" y1="100" x2="230" y2="100" stroke="var(--border)" strokeWidth="1" />
              
              {statusDistribution.map((item, idx) => {
                const maxCount = Math.max(...statusDistribution.map(d => d.count), 2); // baseline scale max
                const barHeight = (item.count / maxCount) * 80;
                const xPos = 20 + idx * 36;
                const yPos = 100 - barHeight;

                return (
                  <g key={idx}>
                    {/* Background Bar track */}
                    <rect 
                      x={xPos} 
                      y="20" 
                      width="16" 
                      height="80" 
                      rx="3" 
                      fill="var(--bg-surface)" 
                      opacity="0.3"
                    />
                    {/* Dynamic Filled Bar */}
                    <motion.rect
                      initial={{ height: 0, y: 100 }}
                      animate={animateOnMount ? { height: barHeight, y: yPos } : {}}
                      transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.05 }}
                      x={xPos}
                      width="16"
                      rx="3"
                      fill={item.color}
                    />
                    {/* Bar Label Count */}
                    <text 
                      x={xPos + 8} 
                      y={yPos - 5} 
                      fontSize="8.5" 
                      fontWeight="bold" 
                      fill="var(--text-primary)" 
                      textAnchor="middle"
                    >
                      {item.count}
                    </text>
                    {/* X axis Label */}
                    <text 
                      x={xPos + 8} 
                      y="112" 
                      fontSize="7.5" 
                      fontWeight="600" 
                      fill="var(--text-muted)" 
                      textAnchor="middle"
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

      </div>

      {/* Backlog Aging Table (PRD Section 5 - Screen 06) */}
      <div style={{ marginTop: "32px", marginBottom: "40px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
          Tabel Usia Antrean Aktif (Aging) <AlertCircle size={18} color="#D97706" />
        </h2>

        <div style={tableCardStyle}>
          {agingBacklogs.length === 0 ? (
            <p style={{ color: "var(--text-muted)", padding: "24px" }}>Tidak ada tiket antrean usang yang aktif.</p>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr style={tableHeaderRowStyle}>
                  <th style={thStyle}>ID Tiket</th>
                  <th style={thStyle}>Judul Permintaan</th>
                  <th style={thStyle}>Kategori</th>
                  <th style={thStyle}>Pelaksana</th>
                  <th style={thStyle}>Usia Tiket</th>
                  <th style={thStyle}>Prioritas</th>
                </tr>
              </thead>
              <tbody>
                {agingBacklogs.map((ticket) => {
                  const isRedAlert = ticket.daysOpen >= 14;
                  const rowBg = isRedAlert ? "#FEF2F2" : "#FFF7E0";
                  
                  // Translate categories on visual layer
                  const categoryMap = {
                    "Data Request": "Permintaan Data",
                    "Bug Report": "Laporan Bug",
                    "Website Feature": "Fitur Website",
                    "Dashboard & Report": "Dashboard & Laporan",
                    "Consultation": "Konsultasi",
                    "Dev Task / Integration": "Tugas Dev / Integrasi",
                    "Access & Permission": "Akses & Izin"
                  };
                  const categoryIndo = categoryMap[ticket.category] || ticket.category;
                  
                  return (
                    <motion.tr
                      key={ticket.id}
                      onClick={() => onViewTicket(ticket.id)}
                      style={{
                        ...tableRowStyle,
                        backgroundColor: rowBg
                      }}
                    >
                      <td style={tdStyle}>
                        <span className="mono" style={{ color: "var(--green-primary)", fontWeight: 700 }}>
                          #{ticket.id}
                        </span>
                      </td>
                      <td style={{ ...tdStyle, fontWeight: 600 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          {isRedAlert ? (
                            <ShieldAlert size={14} color="#EF4444" />
                          ) : (
                            <AlertCircle size={14} color="#F59E0B" />
                          )}
                          <span>{ticket.title}</span>
                        </div>
                      </td>
                      <td style={tdStyle}>{categoryIndo}</td>
                      <td style={tdStyle}>
                        {ticket.assignee ? (
                          <span style={{ fontSize: "13px", fontWeight: 600 }}>
                            {getProfile(ticket.assignee)?.name || "—"}
                          </span>
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Belum Ditugaskan</span>
                        )}
                      </td>
                      <td style={{ ...tdStyle, fontWeight: 700, color: isRedAlert ? "var(--error)" : "#D97706" }}>
                        {ticket.daysOpen} Hari
                      </td>
                      <td style={tdStyle}>
                        <span style={{
                          backgroundColor: "var(--bg-white)",
                          color: "var(--text-primary)",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          border: "1.5px solid var(--border)",
                          fontFamily: "var(--font-mono)",
                          fontSize: "11px",
                          fontWeight: 700
                        }}>
                          {ticket.priorityCode}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// Styling definitions
const containerStyle = {
  padding: "4px 0px"
};

const topActionRowStyle = {
  display: "flex",
  justifyContent: "flex-end",
  marginBottom: "20px"
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "28px",
  flexWrap: "wrap",
  gap: "16px"
};

const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  backgroundColor: "var(--bg-white)",
  color: "var(--text-primary)",
  border: "1.5px solid var(--border)",
  borderRadius: "var(--radius-md)",
  padding: "0 16px",
  height: "40px",
  fontWeight: 600,
  fontSize: "13.5px",
  cursor: "pointer",
  boxShadow: "var(--shadow-1)"
};

const metricsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "16px",
  marginBottom: "28px"
};

const metricCardStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "20px",
  boxShadow: "var(--shadow-1)",
  border: "1px solid var(--border)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  minHeight: "110px",
  textAlign: "left"
};

const metricHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const metricLabelStyle = {
  fontSize: "13px",
  color: "var(--text-muted)",
  fontWeight: 600
};

const metricValStyle = {
  fontSize: "30px",
  fontWeight: 700,
  marginTop: "6px",
  marginBottom: "4px",
  lineHeight: 1
};

const chartGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
  gap: "20px"
};

const chartCardStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  padding: "20px",
  border: "1px solid var(--border)",
  boxShadow: "var(--shadow-1)",
  minHeight: "240px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between"
};

const wideChartCardStyle = {
  ...chartCardStyle,
  gridColumn: "1 / -1",
  minHeight: "260px"
};

const chartHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "16px"
};

const svgContainerStyle = {
  position: "relative",
  flexGrow: 1
};

const chartLegendRow = {
  display: "flex",
  justifyContent: "center",
  gap: "16px",
  marginTop: "8px"
};

const donutLegendList = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  textAlign: "left"
};

const donutLegendItem = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "12px",
  fontWeight: 600
};

const donutLegendColor = {
  width: "10px",
  height: "10px",
  borderRadius: "50%",
  flexShrink: 0
};

const horizontalBarRow = {
  display: "flex",
  alignItems: "center",
  gap: "12px"
};

const tableCardStyle = {
  backgroundColor: "var(--bg-white)",
  borderRadius: "var(--radius-lg)",
  border: "1px solid var(--border)",
  boxShadow: "var(--shadow-1)",
  overflow: "hidden"
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "left"
};

const tableHeaderRowStyle = {
  backgroundColor: "var(--bg-surface)"
};

const thStyle = {
  padding: "16px 20px",
  fontSize: "11px",
  fontWeight: 700,
  color: "var(--text-primary)",
  textTransform: "uppercase",
  letterSpacing: "1px",
  backgroundColor: "var(--bg-surface)",
  borderBottom: "2px solid var(--green-primary)"
};

const tableRowStyle = {
  borderBottom: "1px solid var(--border)",
  cursor: "pointer",
  transition: "background-color var(--transition-fast)"
};

const tdStyle = {
  padding: "14px 20px",
  fontSize: "14px",
  verticalAlign: "middle"
};
