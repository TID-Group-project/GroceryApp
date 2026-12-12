// The "Log out" button with its "Log out?" pop-up.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import LabeledIconButton from "./LabeledIconButton";
import ConfirmModal from "./ConfirmModal";
import { logout, getCurrentUser } from "../../services/authService";

function LogoutButton() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate("/", { replace: true });
  }

  return (
    <>
      <LabeledIconButton
        icon={<LogoutOutlinedIcon />}
        label="Log out"
        sx={{ alignSelf: "flex-end" }}
        onClick={() => setOpen(true)}
      />

      {/* shows who is logged in, so the user knows which account they leave */}
      <ConfirmModal
        open={open}
        onClose={() => setOpen(false)}
        title="Log out?"
        text={`You are logged in as ${getCurrentUser()?.username}.`}
        confirmLabel="Log out"
        busyLabel="Logging out…"
        color="primary"
        onConfirm={handleLogout}
      />
    </>
  );
}

export default LogoutButton;
