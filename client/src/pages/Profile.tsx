// client\src\pages\Dashboard\Profile.tsx
import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Save, Camera, Edit2, Eye, EyeOff } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { profileApi } from "../services/api/profile";
import { toast } from "../components/ui/use-toast";
import type { Profile as UserProfile } from "../types";
import { AxiosError } from "axios";

// Helper to extract error messages properly
const getErrorMessage = (err: unknown): string => {
  if (err instanceof AxiosError) {
    return err.response?.data?.message || err.message;
  }
  if (err instanceof Error) return err.message;
  return "An unexpected error occurred.";
};

// const UPLOADS_URL = import.meta.env.VITE_BASE_URL;
const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL;
// console.log("UPLOADS_URL in Profile.tsx >>> ", UPLOADS_URL);

const Profile = () => {
  const { updateUser } = useAuth();
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState<UserProfile>({
    name: "",
    email: "",
    phone_number: "",
    role_name: "",
    shop_name: "",
    profile_picture: "",
  });

  // ✅ Load profile data on mount
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await profileApi.getProfileInfo();
        const data = res.user;
        console.log("DATA RES >>> ", res);

        if (data) {
          setProfileData({
            name: data.name || "",
            email: data.email || "",
            phone_number: data.phone_number || "",
            role_name: data.role_name || "",
            shop_name: data.shop_name || "",
            profile_picture: data.profile_picture || "",
          });
        }
        // console.log("PROFILE DATA >>> ", res);
      } catch (err) {
        console.error("Error fetching profile:", err);
        toast.error("Failed to load profile.");
      }
    };
    loadProfile();
  }, []);

  // ✅ Change profile picture
  const handleProfilePictureChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profile_picture", file);

    try {
      setLoading(true);
      const res = await profileApi.updateProfilePicture(formData);
      setProfileData((prev) => ({
        ...prev,
        profile_picture: res.profile_picture,
      }));
      // Update global auth context
      updateUser({ profile_picture: res.profile_picture });
      toast.success("Profile picture updated!");
      setIsEditing(false);
    } catch (err) {
      toast.error(getErrorMessage(err) || "Failed to update profile picture.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Save profile changes
  const handleSave = async () => {
    try {
      setLoading(true);
      await profileApi.updateProfileInfo({
        name: profileData.name,
        email: profileData.email,
        phone_number: profileData.phone_number,
      });
      toast.success("Profile info updated!");
      setIsEditing(false);
    } catch (err) {
      toast.error(getErrorMessage(err) || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle Password Update
  const handlePasswordUpdate = async () => {
    if (!passwords.currentPassword || !passwords.newPassword) {
      toast.error("Please fill in both password fields.");
      return;
    }

    try {
      setPasswordLoading(true);
      await profileApi.updatePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success("Password updated successfully!");
      setPasswords({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(getErrorMessage(err) || "Failed to update password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground">Manage your account information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Profile Picture</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            <Avatar
              src={
                profileData.profile_picture
                  ? `${UPLOADS_URL}${profileData.profile_picture}`
                  : undefined
              }
              alt={profileData.name}
              fallback={
                <AvatarFallback>
                  <span className="text-2xl">
                    {profileData.name.charAt(0).toUpperCase()}
                  </span>
                </AvatarFallback>
              }
              className="w-32 h-32"
              size="lg"
            />
            <Input
              type="file"
              accept="image/*"
              onChange={handleProfilePictureChange}
              className="hidden"
              id="profile-picture-upload"
            />
            <Button
              variant="outline"
              onClick={() =>
                document.getElementById("profile-picture-upload")?.click()
              }
            >
              <Camera className="w-4 h-4 mr-2" />
              Change Picture
            </Button>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl flex items-center gap-2">
                Personal Information
              </CardTitle>

              <Button
                variant={isEditing ? "primary" : "outline"}
                disabled={loading}
                onClick={isEditing ? handleSave : () => setIsEditing(true)}
              >
                {isEditing ? (
                  <>
                    <Save className="w-4 h-4 mr-2" /> Save Changes
                  </>
                ) : (
                  <>
                    <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
                  </>
                )}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={profileData.name}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setProfileData({ ...profileData, name: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone_number">Phone Number</Label>
                  <Input id="phone_number" value={profileData.phone_number} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profileData.email}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        email: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Input id="role" value={profileData.role_name} disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shop_name">Shop Name</Label>
                  <Input
                    id="shop_name"
                    type="text"
                    value={profileData.shop_name || "N/A"}
                    disabled
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        shop_name: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                Change Password
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      placeholder="Enter current password"
                      value={passwords.currentPassword}
                      onChange={(e) =>
                        setPasswords({
                          ...passwords,
                          currentPassword: e.target.value,
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      disabled={loading}
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={passwords.newPassword}
                      onChange={(e) =>
                        setPasswords({
                          ...passwords,
                          newPassword: e.target.value,
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      disabled={loading}
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handlePasswordUpdate}
                  disabled={
                    passwordLoading ||
                    !passwords.currentPassword ||
                    !passwords.newPassword
                  }
                >
                  {passwordLoading ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;