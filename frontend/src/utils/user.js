import axios from "axios";

const BACKEND = import.meta.env.VITE_API;

export async function getUserProfile(username) {
  try {
    const response = await axios.get(
      `http://${BACKEND}/user/profile/${encodeURIComponent(username)}`,
    );
    if (response.data?.status === false) {
      console.error(response.data.message ?? "Could not load user profile.");
      return null;
    }

    return response.data.data;
  } catch (error) {
    console.error("Failed to fetch user profile:", error);
    return null;
  }
}