// Bar on the list screen: who the list is shared with.
// Tap it to open the page with the list members.
import Avatar from "@mui/material/Avatar";
import AvatarGroup from "@mui/material/AvatarGroup";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

function SharedBar({ members = [], currentUserId, onClick }) {
  // the names of the other people (not me)
  const others = members
    .filter((member) => member.userId !== currentUserId)
    .map((member) => member.username);

  // "Shared with Lone, Thiago & you"
  const text = `Shared with ${others.join(", ")} & you`;

  return (
    <ListItemButton onClick={onClick} aria-label={`${text}. Open list members`}>
      <AvatarGroup max={4}>
        {members.map((member) => (
          <Avatar key={member.userId}>
            {/* "Y" for you, the first letter of the name for the others */}
            {member.userId === currentUserId
              ? "Y"
              : member.username.charAt(0).toUpperCase()}
          </Avatar>
        ))}
      </AvatarGroup>
      <ListItemText
        primary={text}
        slotProps={{ primary: { variant: "caption", noWrap: true } }}
      />
      <ChevronRightIcon />
    </ListItemButton>
  );
}

export default SharedBar;
