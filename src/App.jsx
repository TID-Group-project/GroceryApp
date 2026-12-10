import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { getCurrentUser } from "./services/authService.js";
import HomePage from "./pages/HomePage.jsx";
import ListPage from "./pages/ListPage.jsx";
import SharePage from "./pages/SharePage.jsx";
import WelcomePage from "./pages/WelcomePage.jsx";
import AuthForm from "./pages/auth/AuthForm.jsx";

// Only logged-in users may see the page; everyone else goes to the start page.
function RequireLogin({ children }) {
  return getCurrentUser() ? children : <Navigate to="/" replace />;
}

// "/" shows the home screen when logged in, and the welcome page otherwise,
// so the address never shows /welcome.
function StartPage() {
  useLocation(); // check again after every navigation, e.g. after logging out
  return getCurrentUser() ? <HomePage /> : <WelcomePage />;
}

// The theme and CssBaseline are set up in main.jsx.
// Any unknown path goes back to "/".
function App() {
  return (
    <Routes>
      <Route path="/" element={<StartPage />} />
      <Route path="/login" element={<AuthForm key="login" mode="login" />} />
      <Route
        path="/register"
        element={<AuthForm key="register" mode="register" />}
      />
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
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
