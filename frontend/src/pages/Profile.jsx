import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";


import { getUserProfile } from "../utils/user.js";

export default function Profile() {
  const { username } = useParams();
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;
    setProfileData(null);
    setIsLoading(true);

    getUserProfile(username).then((data) => {
      if (!isCurrent) return;
      setProfileData(data);
      setIsLoading(false);
    });

    return () => {
      isCurrent = false;
    };
  }, [username]);

  if (isLoading) { return <p>Loading profile...</p> }
  else {
    return (
      <main id="profile-page">
        <button id="back-btn">
          <IoIosArrowBack />
        </button>
        <h1 className="title">{profileData?.display_name ||"No Display Name"}</h1>
        <span className="username-tag">@{username}</span>
      </main>
    )
  }
}