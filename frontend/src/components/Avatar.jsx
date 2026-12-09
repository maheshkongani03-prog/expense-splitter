import { COLORS } from "../utils";

export default function Avatar({ member }) {
  return (
    <span className="avatar" style={{ background: COLORS[member.id % COLORS.length] }}>
      {member.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}