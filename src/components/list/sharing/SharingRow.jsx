// a row in the sharing section, showing the members and an "Add people" button
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import Button from "../../common/Button";
import LabeledIconButton from "../../common/LabeledIconButton";
import SharedWithBar from "./SharedWithBar";

// the members bar on a shared list, otherwise the owner's "Add people" button
function SharingRow({
  members,
  currentUserId,
  isOwner,
  onOpenMembers,
  onAddPeople,
}) {
  if (members.length <= 1) {
    if (!isOwner) return null;
    return (
      <Button
        variant="outlined"
        fullWidth
        startIcon={<PersonAddOutlinedIcon />}
        onClick={onAddPeople}
      >
        Add people
      </Button>
    );
  }

  return (
    <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
      <Box sx={{ flex: 1, minWidth: 0, "& .MuiListItem-root": { mb: 0 } }}>
        <SharedWithBar
          members={members}
          currentUserId={currentUserId}
          onClick={onOpenMembers}
        />
      </Box>
      {isOwner && (
        <LabeledIconButton
          icon={<PersonAddOutlinedIcon />}
          label="Add people"
          circled={false}
          onClick={onAddPeople}
        />
      )}
    </Stack>
  );
}

export default SharingRow;
