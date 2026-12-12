import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import Button from "../../common/Button";

function AddPeopleButton({ onClick }) {
  return (
    <Button
      variant="outlined"
      fullWidth
      startIcon={<PersonAddOutlinedIcon />}
      onClick={onClick}
    >
      Add people
    </Button>
  );
}

export default AddPeopleButton;
