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

export async function searchUsername(username, signal) {
  try {
    const response = await axios.get(
      `http://${BACKEND}/user/s/${encodeURIComponent(username)}`,
      { signal },
    );
    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) return null;
    if (error.response?.status !== 404) {
      console.error("Failed to search for username:", error);
    }
    return {
      status: false,
      message: error.response?.data?.detail ?? "Unable to search for username.",
    };
  }
}