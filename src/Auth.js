import { useState } from 'react';
import { supabase } from './supabaseClient';

function Auth({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState('');

  const handleSubmit = async () => {
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage('Erreur : ' + error.message);
      else onLogin();
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setMessage('Erreur : ' + error.message);
      else setMessage('Compte créé ! Vérifie tes emails pour confirmer 📧');
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "100px auto", fontFamily: "sans-serif" }}>
      <h2>🚑 SupMed — {isLogin ? 'Connexion' : 'Inscription'}</h2>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        style={{ display: "block", width: "100%", marginBottom: "10px", padding: "8px" }}
      />
      <input
        type="password"
        placeholder="Mot de passe"
        value={password}
        onChange={e => setPassword(e.target.value)}
        style={{ display: "block", width: "100%", marginBottom: "10px", padding: "8px" }}
      />

      <button
        onClick={handleSubmit}
        style={{ padding: "10px 20px", background: "#22c55e", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", width: "100%" }}
      >
        {isLogin ? 'Se connecter' : "S'inscrire"}
      </button>

      <p
        onClick={() => setIsLogin(!isLogin)}
        style={{ marginTop: "16px", cursor: "pointer", color: "#22c55e", textAlign: "center" }}
      >
        {isLogin ? "Pas encore de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}
      
      </p>

      {message && <p style={{ marginTop: "16px", textAlign: "center" }}>{message}</p>}
    </div>
  );
}

export default Auth;