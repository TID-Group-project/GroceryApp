// The members of a list, with a loading row.
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import MemberRow from "./MemberRow";

//   isOwner   true = the current user is the owner (can remove others)
//   onRemove  called with the member to remove
function MemberList({ members, loading, currentUserId, isOwner, onRemove }) {
  return (
    <List className="cards">
      {loading ? (
        <ListItem>
          <ListItemText primary="Loading members..." />
        </ListItem>
      ) : (
        members.map((member) => {
          const isYou = currentUserId === member.userId;
          return (
            <MemberRow
              key={member.userId}
              username={member.username}
              isYou={isYou}
              isOwner={member.isOwner}
              canRemove={isOwner && !isYou}
              onRemove={() => onRemove(member)}
            />
          );
        })
      )}
    </List>
  );
}

export default MemberList;
