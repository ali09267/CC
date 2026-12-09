import { Link, Navigate, Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import RequireUser from "./components/RequireUser";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CreateGigPage from "./pages/CreateGigPage";
import EditProfilePage from "./pages/EditProfilePage";
import GigDetailPage from "./pages/GigDetailPage";
import ProfilePage from "./pages/ProfilePage";
import MyApplicationPage from "./pages/MyApplicationPage";

function NotFound() {
  return (
    <div className="card narrow">
      <h2>Page not found</h2>
      <Link to="/">Go to home</Link>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />

      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Old routes redirect to the new authentication flow */}
          <Route path="/welcome" element={<Navigate to="/login" replace />} />

          <Route
            path="/profile/new"
            element={<Navigate to="/register" replace />}
          />

          {/* Public student profile */}
          <Route path="/profile/:id" element={<ProfilePage />} />

          {/* Private routes */}
          <Route element={<RequireUser />}>
            <Route path="/profile/edit" element={<EditProfilePage />} />

            <Route path="/gigs/new" element={<CreateGigPage />} />

            <Route path="/applications" element={<MyApplicationPage />} />
          </Route>

          <Route path="/gigs/:id" element={<GigDetailPage />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
