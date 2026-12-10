import { Routes, Route, Navigate } from "react-router-dom";
import { getCurrentUser } from "./services/authService.js";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import ListPage from "./pages/ListPage.jsx";
import SharePage from "./pages/SharePage.jsx";
import WelcomePage from "./pages/WelcomePage.jsx";

// Only logged-in users may see the page; everyone else is sent to the login screen.
function RequireLogin({ children }) {
  return getCurrentUser() ? children : <Navigate to="/login" replace />;
}

// The theme and CssBaseline are set up in main.jsx.
// "/" is the home screen. Any unknown path goes back to "/".
function App() {
  return (
    <Routes>
      <Route path="/welcome" element={<WelcomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/lists/:listId"
        element={
          <RequireLogin>
            <ListPage />
          </RequireLogin>
        }
      />
      <Route
        path="/lists/:listId/share"
        element={
          <RequireLogin>
            <SharePage />
          </RequireLogin>
        }
      />
      <Route
        path="/"
        element={
          <RequireLogin>
            <HomePage />
          </RequireLogin>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
