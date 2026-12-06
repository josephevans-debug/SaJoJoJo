import ".//css/App.css";
import Header from "./components/Forum_components/Header.jsx";
import Homefeed from "./components/Forum_components/Homefeed.jsx";
import { Routes, Route } from "react-router-dom";
import PostPage from "./components/pages/PostPage.jsx";
import { useState, useEffect } from "react";
import LoginPage from "./components/pages/Login.js";
import PostForm from './components/Forum_components/PostForm.jsx';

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
      <Header user={user} />
      <Routes>
        <Route path="/" element={<Homefeed />} />
        <Route path="/post/:id" element={<PostPage />} />
          <Route path="/create" element={<PostForm />} />
        <Route path="/login" element={<LoginPage onLogin={setUser} />} />
      </Routes>
    </>
  );
}

export default App;
