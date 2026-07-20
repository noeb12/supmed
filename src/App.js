import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Auth from './Auth';
import Signup from './Signup';

const colorMap = {
  green: "#22c55e",
  yellow: "#eab308",
  red: "#ef4444",
  black: "#1f2937",
};

function createColoredIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width: 16px;
      height: 16px;
      background-color: ${color};
      border-radius: 50%;
      border: 2px solid white;
      box-shadow: 0 0 4px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

// Calcule la distance en km entre deux points GPS
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function App() {
  const [userPosition, setUserPosition] = useState(null);
  const [sortedUsers, setSortedUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [session, setSession] = useState(null);

 useEffect(() => {
  const init = async () => {
    const { data: { session } } = await supabase.auth.getSession();
setSession(session);
    const { data } = await supabase.from('profiles').select('*');
    const formatted = data.map(u => ({
      ...u,
      position: [u.lat, u.lng],
      label: {
        green: "🟢 Disponible — vous pouvez venir",
        yellow: "🟡 Disponible — contactez-moi d'abord",
        red: "🔴 Urgences uniquement",
        black: "⚫ Indisponible",
      }[u.availability]
    }));
    setUsers(formatted);
    console.log('Profils récupérés:', formatted);
    setSortedUsers(formatted);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserPosition([latitude, longitude]);
        const withDistance = formatted.map(u => ({
          ...u,
          distance: getDistance(latitude, longitude, u.position[0], u.position[1])
        }));
        setSortedUsers(withDistance.sort((a, b) => a.distance - b.distance));
      },
      () => {
        setSortedUsers(formatted);
      }
    );
  };

  init();
}, []);

 return (
  <div>
    {!session ? (
      <Auth onLogin={() => supabase.auth.getSession().then(({ data: { session } }) => setSession(session))} />
    ) : (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* Barre latérale */}
      <div style={{
        width: "300px",
        overflowY: "auto",
        background: "#f8f9fa",
        padding: "16px",
        boxShadow: "2px 0 8px rgba(0,0,0,0.1)"
      }}>
        <h2 style={{ marginTop: 0 }}>🚑 SupMed</h2>
        <p style={{ color: "gray", fontSize: "13px" }}>Profils triés par distance</p>
        {sortedUsers.map(user => (
          <div key={user.id} style={{
            background: "white",
            borderRadius: "8px",
            padding: "12px",
            marginBottom: "10px",
            borderLeft: `4px solid ${colorMap[user.availability]}`,
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)"
          }}>
            <strong>{user.full_name}</strong>
            <p style={{ margin: "4px 0", fontSize: "13px", color: "#555" }}>{user.role}</p>
            <p style={{ margin: "4px 0", fontSize: "12px" }}>{user.label}</p>
            {user.distance && (
              <p style={{ margin: "4px 0", fontSize: "12px", color: "gray" }}>
                📍 {Math.round(user.distance)} km
              </p>
            )}
          </div>
        ))}
      </div>
      <Signup />

      {/* Carte */}
      <div style={{ flex: 1 }}>
        <MapContainer
          center={[46.603354, 1.888334]}
          zoom={6}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© OpenStreetMap'
          />
          {sortedUsers.map(user => (
            <Marker
              key={user.id}
              position={user.position}
              icon={createColoredIcon(colorMap[user.availability])}
            >
              <Popup>
                <strong>{user.full_name}</strong><br />
                {user.role}<br />
                {user.label}<br />
                {user.distance && `📍 ${Math.round(user.distance)} km`}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

    </div>
    )}
    </div>
  );
}

export default App;