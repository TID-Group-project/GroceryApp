// Log in and Create account screens in one component: `mode` picks the texts and rules.
// Same layout for both, so users recognise it: one main button and a small link
// (in our usability test, two buttons of the same size confused 2 of 4 participants).
// The authentication itself is done by authService (login / register).
import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import Alert from "@mui/material/Alert";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Button from "../../components/common/Button";
import TextInput from "../../components/common/TextInput";
import { login, register } from "../../services/authService";

// Short passwords are easy to guess; 6 is also the minimum we tell users.
const MIN_PASSWORD_LENGTH = 6;

// Everything that differs between the two modes.
const MODES = {
  login: {
    title: "Log in",
    busyLabel: "Logging in…",
    passwordAutoComplete: "current-password",
    submit: login,
    // Error for each field ("" = no error).
    validate: (form) => ({
      username: form.username.trim() === "" ? "Enter your username" : "",
      password: form.password === "" ? "Enter your password" : "",
    }),
    footerText: "Don't have an account?",
    footerLinkLabel: "Register",
    footerLinkTo: "/register",
  },
  register: {
    title: "Create account",
    busyLabel: "Creating account…",
    // Lets password managers suggest a new strong password.
    passwordAutoComplete: "new-password",
    // register() also logs the user in, so we can go straight home.
    submit: register,
    validate: (form) => ({
      username: form.username.trim() === "" ? "Enter a username" : "",
      password:
        form.password.length < MIN_PASSWORD_LENGTH
          ? `Use at least ${MIN_PASSWORD_LENGTH} characters`
          : "",
    }),
    footerText: "Already have an account?",
    footerLinkLabel: "Log in",
    footerLinkTo: "/login",
  },
};

const initialState = { username: "", password: "" };

function AuthForm({ mode }) {
  const navigate = useNavigate();
  const config = MODES[mode]; // the texts and rules of this mode

  const [form, setForm] = useState(initialState);
  // Field errors appear only after the first press of the button, not while typing.
  const [submitted, setSubmitted] = useState(false);
  const [pageError, setPageError] = useState("");
  const [saving, setSaving] = useState(false);

  const errors = config.validate(form);
  const canSubmit = !errors.username && !errors.password;

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setSubmitted(true);
    setPageError("");

    if (!canSubmit) return;

    try {
      setSaving(true);
      await config.submit(form.username, form.password);
      navigate("/"); // logged in now, so "/" shows the home screen
    } catch (error) {
      setPageError(error.message); // e.g. "Wrong username or password."
    } finally {
      setSaving(false);
    }
  }

  return (
    <Container>
      <Typography variant="h1">{config.title}</Typography>

      {pageError && <Alert severity="error">{pageError}</Alert>}

      <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
        <TextInput
          label="Username"
          autoComplete="username"
          value={form.username}
          onChange={(event) => updateField("username", event.target.value)}
          error={submitted ? errors.username : ""}
        />
        <TextInput
          label="Password"
          type="password"
          autoComplete={config.passwordAutoComplete}
          value={form.password}
          onChange={(event) => updateField("password", event.target.value)}
          error={submitted ? errors.password : ""}
        />
        <Button type="submit" disabled={saving} fullWidth>
          {saving ? config.busyLabel : config.title}
        </Button>
      </Stack>

      <Typography variant="body1" sx={{ textAlign: "center" }}>
        {config.footerText}{" "}
        <Link component={RouterLink} to={config.footerLinkTo}>
          {config.footerLinkLabel}
        </Link>
      </Typography>
    </Container>
  );
}

export default AuthForm;