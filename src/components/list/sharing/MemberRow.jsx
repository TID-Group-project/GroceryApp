// a row in the member list, showing the username and an optional "remove" button
import IconButton from "@mui/material/IconButton";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Chip from "@mui/material/Chip";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";

function MemberRow({ username, isYou, isOwner, canRemove, onRemove }) {
  return (
    <ListItem
      secondaryAction={
        canRemove && (
          <IconButton
            edge="end"
            aria-label={`Remove ${username}`}
            onClick={onRemove}
          >
            <DeleteOutlineIcon />
          </IconButton>
        )
      }
    >
      <ListItemIcon>
        <PersonOutlineIcon />
      </ListItemIcon>
      <ListItemText
        primary={
          <>
            {isYou ? "You" : username}
            {isOwner && <Chip label="Admin" size="small" />}
          </>
        }
        slotProps={{ primary: { variant: "h4" } }}
      />
    </ListItem>
  );
}

export default MemberRow;
