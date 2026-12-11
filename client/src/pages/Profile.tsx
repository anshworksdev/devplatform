import { useAuth } from "../hooks/useAuth";

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">My Profile</h1>
      <p>Name: {user?.name}</p>
      <p>Username: @{user?.username}</p>
    </div>
  );
};

export default Profile;
