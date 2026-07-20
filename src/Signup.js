import { useState } from 'react';
import { supabase } from './supabaseClient';

function Signup() {
  const [form, setForm] = useState({
    full_name: '',
    role: '',
    availability: 'green',
    city: '',
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };


    // Géocoder la ville en coordonnées GPS
   const handleSubmit = async () => {
  const geoRes = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(form.city)}&format=json&limit=1`
  );
  const geoData = await geoRes.json();

  if (!geoData.length) {
    setMessage('Ville introuvable, vérifie le nom !');
    return;
  }

  const lat = parseFloat(geoData[0].lat);
  const lng = parseFloat(geoData[0].lon);

  const { data: { user } } = await supabase.auth.getUser();
  const { data: existingProfile, error: profileError } = await supabase
  .from('profiles')
  .select('id')
  .eq('user_id', user.id)
  .maybeSingle();

if (existingProfile) {
  setMessage('Tu as déjà un profil SupMed !');
  return;
}

  const { error } = await supabase.from('profiles').insert([{ 
    user_id: user.id,
    full_name: form.full_name,
    role: form.role,
    availability: form.availability,
    city: form.city,
    lat,
    lng,
  }]);
  console.log('Erreur insert:', error);
console.log('User:', user);

  if (error) {
    setMessage('Erreur : ' + error.message);
  } else {
    setMessage('Profil créé avec succès ! 🎉');
    window.location.reload();
  }
};


  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", fontFamily: "sans-serif" }}>
      <h2>🚑 Créer mon profil SupMed</h2>

      <input
        name="full_name"
        placeholder="Nom complet"
        value={form.full_name}
        onChange={handleChange}
        style={{ display: "block", width: "100%", marginBottom: "10px", padding: "8px" }}
      />
      <input
        name="role"
        placeholder="Formation (ex: Infirmier, PSC1...)"
        value={form.role}
        onChange={handleChange}
        style={{ display: "block", width: "100%", marginBottom: "10px", padding: "8px" }}
      />
      <input
        name="city"
        placeholder="Ville"
        value={form.city}
        onChange={handleChange}
        style={{ display: "block", width: "100%", marginBottom: "10px", padding: "8px" }}
      />

      <select
        name="availability"
        value={form.availability}
        onChange={handleChange}
        style={{ display: "block", width: "100%", marginBottom: "10px", padding: "8px" }}
      >
        <option value="green">🟢 Disponible — vous pouvez venir</option>
        <option value="yellow">🟡 Disponible — contactez-moi d'abord</option>
        <option value="red">🔴 Urgences uniquement</option>
        <option value="black">⚫ Indisponible</option>
      </select>

      <button
        onClick={handleSubmit}
        style={{ padding: "10px 20px", background: "#22c55e", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
      >
        Créer mon profil
      </button>

      {message && <p style={{ marginTop: "16px" }}>{message}</p>}
    </div>
  );
}

export default Signup;