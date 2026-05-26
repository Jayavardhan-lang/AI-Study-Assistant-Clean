/**
 * components/DashboardCard.jsx
 * Reusable stat card for the dashboard.
 *
 * Props:
 *   icon    — emoji or icon string
 *   label   — card title
 *   value   — the stat number/text
 *   color   — "purple" | "green" | "orange" | "pink"
 *   trend   — optional trend text e.g. "+3 this week"
 */

import "./DashboardCard.css";

function DashboardCard({ icon, label, value, color = "purple", trend }) {
  return (
    <div className={`dash-card dash-card--${color}`}>
      <div className="dash-card-icon">{icon}</div>
      <div className="dash-card-body">
        <span className="dash-card-label">{label}</span>
        <span className="dash-card-value">{value}</span>
        {trend && <span className="dash-card-trend">{trend}</span>}
      </div>
    </div>
  );
}

export default DashboardCard;
