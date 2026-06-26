// client/src/services/api/profile.ts
import { api, apiForm } from "@/services/axiosInstance";
import type { Profile } from "@/types";

export interface ProfileResponse {
  message: string;
  user: Profile & { id?: number; created_at?: string; updated_at?: string };
}

export const profileApi = {
  // Fetch authenticated user's profile
  getProfileInfo: async () => {
    const res = await api.get<ProfileResponse>("/profile/me");
    return res.data;
  },

  // Update name, email, or phone of the user
  updateProfileInfo: async (data: Partial<Pick<Profile, "name" | "email" | "phone_number">>) => {
    const res = await api.put<ProfileResponse>("/profile/update", data);
    return res.data;
  },

  // Update the user profile picture using form data
  updateProfilePicture: async (data: FormData) => {
    const res = await apiForm.put<{ message: string; profile_picture: string }>(
      "/profile/update-picture",
      data,
    );
    console.log(res.data);
    return res.data;
  },

  // Change user password
  updatePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const res = await api.put<{ message: string }>("/profile/change-password", data);
    return res.data;
  },
};
