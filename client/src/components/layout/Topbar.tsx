// client/src/components/layout/Topbar.tsx
import React, { useCallback, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { profileApi } from "../../services/api/profile"; // 🔥 Import profile API
import { cn } from "../../lib/utils";
import { Avatar, AvatarFallback } from "../ui/avatar";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TopbarProps {
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
  className?: string;
}

interface UserInfoProps {
  name: string;
  role: string;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const UserInfo: React.FC<UserInfoProps> = ({ name, role }) => {
  const formattedRole =
    role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

  return (
    <div className="flex flex-col items-end">
      <span className="text-sm font-medium text-gray-900 leading-tight">
        {name}
      </span>
      <span className="text-xs text-gray-500 leading-tight">
        {formattedRole}
      </span>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const Topbar: React.FC<TopbarProps> = ({
  onToggleSidebar,
  isSidebarOpen = false,
  className,
}) => {
  const { user: authUser, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  // 🔥 Local state for fresh profile data (like Profile.tsx)
  const [profilePicture, setProfilePicture] = useState<string | undefined>(
    undefined,
  );
  const [displayName, setDisplayName] = useState<string>("User");
  const [displayRole, setDisplayRole] = useState<string>("Staff");

  const handleProfileNavigate = useCallback(() => {
    navigate("/profile");
  }, [navigate]);

  // ✅ Load fresh profile data on mount (mirrors Profile.tsx logic)
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await profileApi.getProfileInfo();
        const data = res.user;

        if (data) {
          setDisplayName(data.name || authUser?.name || "User");
          setDisplayRole(data.role_name || authUser?.role_name || "Staff");
          setProfilePicture(
            data.profile_picture
              ? `${import.meta.env.VITE_UPLOADS_URL}${data.profile_picture}`
              : undefined,
          );
        }
      } catch (err) {
        console.error("Error fetching profile in Topbar:", err);
        // Fallback to AuthContext data if API fails
        setDisplayName(authUser?.name || "User");
        setDisplayRole(authUser?.role_name || "Staff");
      }
    };

    // Only fetch if we have auth token (user is authenticated)
    if (!authLoading && authUser) {
      loadProfile();
    }
  }, [authLoading, authUser]);

  // Fallback to AuthContext while profile loads
  useEffect(() => {
    if (!profilePicture && authUser) {
      setDisplayName(authUser.name || "User");
      setDisplayRole(authUser.role_name || "Staff");
      setProfilePicture(
        authUser.profile_picture
          ? `${import.meta.env.VITE_UPLOADS_URL}${authUser.profile_picture}`
          : undefined,
      );
    }
  }, [authUser, profilePicture]);

  const avatarSrc = profilePicture;

  return (
    <header
      role="banner"
      className={cn(
        "sticky top-0 z-10 flex h-16 flex-shrink-0",
        "bg-white border-b border-[hsl(var(--border))]",
        "shadow-sm",
        className,
      )}
    >
      {/* Mobile sidebar toggle */}
      <button
        type="button"
        aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
        aria-expanded={isSidebarOpen}
        aria-controls="sidebar"
        onClick={onToggleSidebar}
        className={cn(
          "border-r border-[hsl(var(--border))] px-4",
          "text-[hsl(var(--primary))]",
          "transition-colors duration-200",
          "hover:bg-[hsl(var(--primary)/0.05)]",
          "focus:outline-none focus-visible:ring-2",
          "focus-visible:ring-inset focus-visible:ring-[hsl(var(--primary))]",
          "lg:hidden",
        )}
      >
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>


      {/* Left section with role badge */}
      <div className="flex items-center gap-3 ml-4">
        <div className={cn(
          "px-2 py-1 rounded-md text-xs font-medium",
          displayRole === "admin"
            ? "bg-purple-100 text-purple-700 border border-purple-200"
            : "bg-blue-100 text-blue-700 border border-blue-200"
        )}>
          {displayRole === "admin" ? "ADMIN" : "STAFF"}
        </div>
      </div>

      {/* Right section */}
      <div className="flex flex-1 items-center justify-end px-4">
        <div className="flex items-center gap-3">
          <UserInfo name={displayName} role={displayRole} />

          {/* Avatar Button */}
          <button
            type="button"
            onClick={handleProfileNavigate}
            aria-label="Go to profile"
            className={cn(
              "relative h-9 w-9 rounded-full overflow-hidden border-2 border-white shadow-sm",
              "bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]",
              "ring-offset-background transition-all duration-200",
              "hover:ring-2 hover:ring-[hsl(var(--primary))] hover:ring-offset-2",
              "focus-visible:outline-none focus-visible:ring-2",
              "focus-visible:ring-[hsl(var(--primary))] focus-visible:ring-offset-2",
            )}
          >
            {/* 🔥 Key prop forces re-mount when src changes (fixes reload issue) */}
            <Avatar
              key={avatarSrc || "fallback"}
              src={avatarSrc}
              alt={displayName}
              fallback={
                <AvatarFallback>
                  <span className="text-sm font-semibold">
                    {displayName.trim().charAt(0).toUpperCase()}
                  </span>
                </AvatarFallback>
              }
              className="h-full w-full"
              size="md"
            />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;