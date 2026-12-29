import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";


import { IoIosArrowBack } from "react-icons/io";
import { MdEdit, MdAdd } from "react-icons/md";

import { getUserProfile } from "../utils/user.js";

export default function Profile() {
  const { username } = useParams();
  const navigate = useNavigate();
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

  if (isLoading) {
    return (
      <main id="profile-page" className="profile-state-page">
        <div className="profile-loading" aria-label="Loading profile">
          <span className="profile-loading-line profile-loading-line-wide" />
          <span className="profile-loading-line" />
        </div>
      </main>
    );
  }

  if (!profileData) {
    return (
      <main id="profile-page" className="profile-state-page">
        <section className="profile-empty-state" aria-live="polite">
          <span className="profile-empty-mark">?</span>
          <h1>Profile unavailable</h1>
          <p>We couldn't find this user or load their profile.</p>
          <button className="profile-back-action" onClick={() => navigate(-1)}>
            <IoIosArrowBack />
            Go back
          </button>
        </section>
      </main>
    );
  }

  const displayName = profileData.display_name?.trim() || "No display name";
  const interests = Array.isArray(profileData.interests) ? profileData.interests : [];
  const languages = Array.isArray(profileData.languages) ? profileData.languages : [];
  const age = Number(profileData.age) > 0 ? `${profileData.age} years old` : null;
  const genderLabels = { m: "Man", f: "Woman", o: "Other" };
  const gender = genderLabels[profileData.gender] || null;
  const details = [age, gender].filter(Boolean);

  return (
    <main id="profile-page">
      <nav className="profile-toolbar" aria-label="Profile navigation">
        <button
          id="back-btn"
          type="button"
          aria-label="Go back"
          onClick={() => navigate(-1)}
        >
          <IoIosArrowBack />
        </button>
        <span>Profile</span>
      </nav>

      <article className="profile-card">
        <header className="profile-hero">
          <div className="profile-heading">
            <h1 className="title">{displayName}</h1>
            <span className="username-tag">@{username}</span>
            {details.length > 0 && (
              <p className="profile-details">
                {details.map((detail, index) => (
                  <span key={detail}>
                    {index > 0 && <i aria-hidden="true">•</i>}
                    {detail}
                  </span>
                ))}
              </p>
            )}
          </div>
          <div className="profile-buttons">
            <button type="button"><MdAdd /></button>
            <button type="button"><MdEdit /></button>
          </div>
        </header>

        <div className="profile-content">
          <section className="profile-section profile-bio">
            <h2>About</h2>
            <p>{profileData.bio?.trim() || "This user hasn't added a bio yet."}</p>
          </section>

          <section className="profile-section">
            <h2>Interests</h2>
            {interests.length > 0 ? (
              <div className="profile-tags-container">
                {interests.map((interest) => (
                  <span key={interest} className="profile-tag">{interest}</span>
                ))}
              </div>
            ) : (
              <p className="profile-empty-copy">No interests added</p>
            )}
          </section>

          <section className="profile-section">
            <h2>Languages</h2>
            {languages.length > 0 ? (
              <div className="profile-tags-container">
                {languages.map((language) => (
                  <span key={language} className="profile-tag profile-language-tag">
                    {language}
                  </span>
                ))}
              </div>
            ) : (
              <p className="profile-empty-copy">No languages added</p>
            )}
          </section>
        </div>
      </article>
    </main>
  );
}