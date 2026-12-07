import ".//css/App.css";
import Header from "./components/Forum_components/Header.jsx";
import Homefeed from "./components/Forum_components/Homefeed.jsx";
import { Routes, Route } from "react-router-dom";
import PostPage from "./components/pages/PostPage.jsx";
import { useState, useEffect } from "react";
import LoginPage from "./components/pages/Login.js";
import RegisterPage from "./components/pages/Register.js";
import PostForm from "./components/Forum_components/PostForm.jsx";
import CommunityForm from "./components/Forum_components/CommunityForm.jsx";
import Sidelayout from "./components/Forum_components/Sidelayout.jsx";

function App() {
  //  const API_BASE = "http://localhost:3000/api";
  //  const [loading, setLoading] = useState(true);
  //  const [error, setError] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : null))
      .then(setUser);
  }, []);

  return (
    <>
      <Header user={user} onLogout={() => setUser(null)} />
      <Routes>
        <Route element={<Sidelayout user={user} />}>
          <Route path="/" element={<Homefeed user={user} />} />
          <Route path="/post/:id" element={<PostPage user={user} onLoggedOut={setUser} />} />
        </Route>
        <Route path="/create" element={<PostForm />} />
        <Route path="/create-community" element={<CommunityForm />} />
        <Route path="/login" element={<LoginPage onLogin={setUser} />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </>
  );
}

export default App;
