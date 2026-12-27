import axios from "axios";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FloatingWindow } from "./FloatingWindow";
import { getToken } from "../utils/auth.js";
import { explainError } from "../utils/utils.js";

const BACKEND = import.meta.env.VITE_API;
const DEFAULT_PREFERENCES = {
  interests: ["writing", "reading"],
  languages: ["english", "hindi"],
  gender: "a",
};

function getPreferencesCacheKey(username) {
  return username ? `xplorer:preferences:${username}` : null;
}

function normalizePreferences(data) {
  const gender = data?.preferred_gender ?? data?.gender;
  return {
    interests: Array.isArray(data?.interests)
      ? data.interests.filter((interest) => typeof interest === "string")
      : [],
    languages: Array.isArray(data?.languages)
      ? data.languages.filter((language) => typeof language === "string")
      : [],
    gender: !gender || gender === "any" ? "a" : gender,
  };
}

function readCachedPreferences(cacheKey) {
  if (!cacheKey) return null;

  try {
    const cached = localStorage.getItem(cacheKey);
    return cached ? normalizePreferences(JSON.parse(cached)) : null;
  } catch (error) {
    console.warn("Could not read cached preferences:", error);
    return null;
  }
}

function cachePreferences(cacheKey, preferences) {
  if (!cacheKey) return;

  try {
    localStorage.setItem(cacheKey, JSON.stringify(preferences));
  } catch (error) {
    console.warn("Could not cache preferences:", error);
  }
}

export function Preferences({ methods }){
  const [preferences, setPreferences] = useState(() => {
    const cacheKey = getPreferencesCacheKey(localStorage.getItem("username"));
    return readCachedPreferences(cacheKey) ?? DEFAULT_PREFERENCES;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const cacheKey = getPreferencesCacheKey(localStorage.getItem("username"));
    cachePreferences(cacheKey, preferences);
  }, [preferences]);

  async function handleSubmit() {
    const token = getToken();
    if (!token) {
      toast.error("Please log in to update your preferences.");
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.put(
        `http://${BACKEND}/user/preferences`,
        {
          interests: preferences.interests,
          languages: preferences.languages,
          preferred_gender: preferences.gender,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.success("Preferences updated.");
    } catch (error) {
      console.error("Failed to update preferences:", error);
      toast.error(explainError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <FloatingWindow methods={methods} id="preferences" aria-busy={isSubmitting}>
      <h1 className="title">Preferences</h1>

      <div className="preferences-section">
        <span className="label">Interests</span>
        <TagInput
          tags={preferences.interests}
          setTags={(interests) => setPreferences((current) => ({ ...current, interests }))}
          placeholder={"add preferences"}
        />
      </div>

      <div className="preferences-section">
        <span className="label">Languages</span>
        <TagInput
          tags={preferences.languages}
          setTags={(languages) => setPreferences((current) => ({ ...current, languages }))}
          placeholder={"add languages"}
        />
      </div>
      <div className="preferences-section">
        <label className="label" htmlFor="preference-gender">Gender</label>
        <select
          id="preference-gender"
          className="preferences-select"
          value={preferences.gender}
          onChange={(e) => setPreferences((current) => ({ ...current, gender: e.target.value }))}
        >
          <option value="a">Any</option>
          <option value="m">Male</option>
          <option value="f">Female</option>
          <option value="n">Non-binary</option>
        </select>
      </div>
      <button
        type="button"
        className="btn btn-primary preferences-submit"
        onClick={handleSubmit}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Save preferences"}
      </button>
    </FloatingWindow>
  )
}



export default function TagInput({ tags, setTags, placeholder }) {
  const [text, setText] = useState("");

  const remove = (tag) => setTags(tags.filter((t) => t !== tag));

  function handleKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const tag = text.trim();
      if (tag && !tags.includes(tag)) setTags([...tags, tag]);
      setText("");
    } else if (e.key === "Backspace" && !text && tags.length) {
      remove(tags[tags.length - 1]);
    }
  }

  return (
    <label className="tag-input">
      {tags.map((tag) => (
        <span key={tag} className="tag">
          {tag}
          <button type="button" aria-label={`Remove ${tag}`} onClick={() => remove(tag)}>×</button>
        </span>
      ))}
      <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={handleKeyDown} placeholder={!tags.length ? placeholder : ""}/>
    </label>
  );
}