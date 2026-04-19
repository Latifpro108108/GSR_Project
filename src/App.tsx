import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useHydrationData } from "./useHydrationData";
type HydrationState = ReturnType<typeof useHydrationData>;

const navItems = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/trends", label: "Trends" },
  { path: "/recommendations", label: "Recommendations" },
  { path: "/treatment", label: "Before / After" },
  { path: "/profile", label: "Profile" },
  { path: "/sync", label: "Live Sync" },
];

function getZone(index: number) {
  if (index <= 30) return "low";
  if (index <= 60) return "moderate";
  return "good";
}

function zoneText(index: number) {
  if (index <= 30) return "Low Hydration";
  if (index <= 60) return "Moderate Hydration";
  return "Good Hydration";
}

function Layout({ children, data }: { children: React.ReactNode; data: HydrationState }) {
  const location = useLocation();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>GSR Hydration</h1>
        <p>Clinical-style hydration monitor</p>
        <nav>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={location.pathname === item.path ? "active" : ""}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="content">
        <section className={`status-banner ${data.isLive ? "ok" : "warn"}`}>
          <strong>{data.isLive ? "Live Firebase Sync" : "Fallback Mode"}</strong>
          <span>
            Source: {data.source} {data.lastSyncAt ? `| Last sync ${new Date(data.lastSyncAt).toLocaleTimeString()}` : ""}
          </span>
          {data.error ? <small>{data.error}</small> : null}
        </section>
        {children}
      </main>
    </div>
  );
}

function Dashboard({ data }: { data: HydrationState }) {
  const { latest, trendDelta } = data;
  const zone = getZone(latest.hydrationIndex);
  return (
    <div className="grid dashboard-grid">
      <section className="card hero">
        <h2>Current Hydration Index</h2>
        <div className={`score ${zone}`}>{latest.hydrationIndex}/100</div>
        <p className={`pill ${zone}`}>{zoneText(latest.hydrationIndex)}</p>
      </section>
      <section className="card">
        <h3>Trend</h3>
        <p className="value">{trendDelta >= 0 ? `+${trendDelta}` : trendDelta}</p>
        <small>From last reading</small>
      </section>
    </div>
  );
}

function Trends({ data }: { data: HydrationState }) {
  const { chartData, weeklyAverage, morningEvening } = data;
  return (
    <div className="stack">
      <section className="card">
        <h2>Daily Hydration Trend</h2>
        <div className="chart">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="4 4" />
              <XAxis dataKey="label" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Area type="monotone" dataKey="hydrationIndex" stroke="#2563eb" fill="#93c5fd" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="card two-cols">
        <div>
          <h3>Weekly Average</h3>
          <p className="value">{weeklyAverage}/100</p>
        </div>
        <div>
          <h3>Morning vs Evening</h3>
          <p className="value">
            {morningEvening.morning} / {morningEvening.evening}
          </p>
        </div>
      </section>
    </div>
  );
}

function Recommendations({ data }: { data: HydrationState }) {
  const { latest } = data;
  const index = latest.hydrationIndex;
  const tips =
    index <= 30
      ? [
          "Increase fluid intake and apply moisturizer.",
          "Reduce harsh soap use.",
          "Recheck after 30 minutes.",
        ]
      : index <= 60
        ? ["Maintain routine care and observe changes."]
        : ["Hydration appears satisfactory. Keep current habits."];

  return (
    <section className="card stack">
      <h2>Personalized Recommendations</h2>
      <p className="muted">Based on current index: {index}/100</p>
      {tips.map((tip) => (
        <p key={tip} className="advice">
          {tip}
        </p>
      ))}
    </section>
  );
}

function Treatment({ data }: { data: HydrationState }) {
  const { latest, previous } = data;
  const diff = latest.hydrationIndex - previous.hydrationIndex;
  return (
    <section className="card">
      <h2>Before / After Treatment</h2>
      <div className="two-cols">
        <p>Before: {previous.hydrationIndex}</p>
        <p>After 20 mins: {latest.hydrationIndex}</p>
      </div>
      <p className="value">Improvement: {diff >= 0 ? `+${diff}` : diff}</p>
      <p className="muted">Effectiveness: {diff >= 15 ? "Good Response" : "Moderate Response"}</p>
    </section>
  );
}

function Profile() {
  return (
    <section className="card stack">
      <h2>User Profile</h2>
      <p className="muted">Connect this form to Firebase Auth + Firestore `users/{`{uid}`}`.</p>
      <div className="two-cols">
        <input placeholder="Name" />
        <input placeholder="Age group" />
        <input placeholder="Gender (optional)" />
        <input placeholder="Skin type" />
        <input placeholder="Dry skin issues" />
        <input placeholder="Diabetes risk (optional)" />
      </div>
      <button type="button">Save Profile</button>
    </section>
  );
}

function Sync({ data }: { data: HydrationState }) {
  const { latest } = data;
  return (
    <section className="card stack">
      <h2>Device Live Sync</h2>
      <p>Connected: YES</p>
      <p>Battery: 78%</p>
      <p>Sensor Contact: {latest.contact ? "Good" : "No Contact"}</p>
      <p className="muted">Reading Streaming from Firebase...</p>
      <div className="chart">
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={[latest]}>
            <Line type="monotone" dataKey="hydrationIndex" stroke="#16a34a" />
            <Tooltip />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default function App() {
  const data = useHydrationData();
  return (
    <Layout data={data}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard data={data} />} />
        <Route path="/trends" element={<Trends data={data} />} />
        <Route path="/recommendations" element={<Recommendations data={data} />} />
        <Route path="/treatment" element={<Treatment data={data} />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/sync" element={<Sync data={data} />} />
      </Routes>
    </Layout>
  );
}
