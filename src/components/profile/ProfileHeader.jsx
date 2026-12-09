import useCustomerWideLayout from "../../hooks/useCustomerWideLayout";
import MenuDrawer from "../common/MenuDrawer";
import ProfileAvatar from "./ProfileAvatar";

export default function ProfileHeader({ user }) {
  const isWide = useCustomerWideLayout();
  return (
    <div className="profile-header">
      {!isWide && (
        <div className="profile-header__topbar">
          <MenuDrawer />
        </div>
      )}

      <ProfileAvatar user={user} />
    </div>
  );
}
