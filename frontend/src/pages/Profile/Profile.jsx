import React, { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";
import "./Profile.css";
import { trackEvent } from "../../services/analytics";
import { useToast } from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { AESTHETICS } from "../../data/aesthetics";
import { getProfile, updateProfile, uploadProfilePhoto } from "../../services/profileApi";
import { getErrorMessage } from "../../services/apiError";
import { getFavouriteList } from "../../services/fitsApi";

// First letter of the first two words of the name, e.g. "Vinanti Pansari" -> "VP"
const initialsOf = (name) =>
  (name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

const validateName = (value) => {
  if (!value.trim()) return "Name is required.";
  if (value.trim().length < 2) return "Name must be at least 2 characters.";
  return "";
};

const validateStyleGoal = (value) => {
  if (!value.trim()) return "Style goal is required.";
  if (value.trim().length < 10)
    return "Style goal must be at least 10 characters.";
  return "";
};

function Profile() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [name, setName] = useState("");
  const [styleGoal, setStyleGoal] = useState("");
  const [selectedAesthetics, setSelectedAesthetics] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [favouriteCount, setFavouriteCount] = useState(null);
  const [favouritesError, setFavouritesError] = useState(null);
  const fileInputRef = useRef(null);

  // GET /getFavouriteList?page=1 on mount; only the total count is shown on this page
  useEffect(() => {
    if (!user) return;
    let active = true;
    setFavouritesError(null);

    getFavouriteList({ page: 1 })
      .then(({ pagination }) => {
        if (active) setFavouriteCount(pagination?.totalOutfits ?? 0);
      })
      .catch((err) => {
        if (active) setFavouritesError(getErrorMessage(err, "We could not load your favorites."));
      });

    return () => {
      active = false;
    };
  }, [user]);

  // GET /profile once the user is signed in; "Try again" repeats it after an error
  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setLoadError(null);

    getProfile()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setName(data.name);
        setStyleGoal(data.styleGoal);
        setSelectedAesthetics(data.aesthetics);
      })
      .catch((err) => {
        if (active) setLoadError(getErrorMessage(err, "We could not load your profile. Please try again."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, attempt]);

  // Saves a new photo: upload to Storage, then store its link on the profile
  const handleAvatarChange = async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    trackEvent("profile_avatar_changed", { file_type: file.type });

    try {
      const photoURL = await uploadProfilePhoto(user.uid, file);
      const updated = await updateProfile({ photoURL });
      setProfile(updated);
      showToast("Profile photo updated!", "success");
    } catch (err) {
      showToast(getErrorMessage(err, "We could not update your photo. Please try again."), "error");
    }
  };

  const isFormComplete =
    !validateName(name) && !validateStyleGoal(styleGoal);

  // Save stays disabled until something differs from the saved profile
  const hasChanges =
    Boolean(profile) &&
    (name.trim() !== profile.name ||
      styleGoal.trim() !== profile.styleGoal ||
      selectedAesthetics.length !== profile.aesthetics.length ||
      selectedAesthetics.some((item) => !profile.aesthetics.includes(item)));

  const toggleAesthetic = (aesthetic) => {
    setSelectedAesthetics((previous) =>
      previous.includes(aesthetic)
        ? previous.filter((item) => item !== aesthetic)
        : [...previous, aesthetic]
    );
    trackEvent("profile_aesthetic_selected", { aesthetic });
  };

  const handleBlur = (field) => {
    const message =
      field === "name" ? validateName(name) : validateStyleGoal(styleGoal);
    setErrors((prev) => ({ ...prev, [field]: message }));
  };

  // PATCH /profile with the editable fields; the saved profile replaces what is shown
  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {
      name: validateName(name),
      styleGoal: validateStyleGoal(styleGoal),
    };
    setErrors(nextErrors);

    if (nextErrors.name || nextErrors.styleGoal) {
      trackEvent("profile_validation_failed");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile({
        name: name.trim(),
        styleGoal: styleGoal.trim(),
        aesthetics: selectedAesthetics,
      });
      setProfile(updated);
      setName(updated.name);
      setStyleGoal(updated.styleGoal);
      setSelectedAesthetics(updated.aesthetics);
      trackEvent("profile_saved", { aesthetics: selectedAesthetics });
      showToast("Profile saved successfully!", "success");
    } catch (err) {
      showToast(getErrorMessage(err, "We could not save your profile. Please try again."), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <Sidebar />

      <main className="profile-content">
        <header className="profile-header">
          <h1>Your Profile</h1>
          <p>A style space that feels personal.</p>
        </header>

        {loadError && (
          <p className="fits-range-note" role="alert">
            {loadError}{" "}
            <button type="button" onClick={() => setAttempt((count) => count + 1)}>Try again</button>
          </p>
        )}

        {loading ? (
          <Loader label="Loading your profile..." />
        ) : (
          profile && (
            <div className="profile-layout">
              <section className="profile-form-card">
                <div className="profile-user-heading">
                  <button
                    type="button"
                    className="profile-avatar-btn"
                    onClick={() => fileInputRef.current.click()}
                    aria-label="Change profile photo"
                  >
                    {profile.photoURL ? (
                      <img src={profile.photoURL} alt={profile.name} />
                    ) : (
                      <span
                        aria-label={profile.name}
                        style={{
                          display: "grid",
                          placeItems: "center",
                          width: "45px",
                          height: "45px",
                          borderRadius: "50%",
                          background: "#efe4d3",
                          color: "#8a6a44",
                          fontFamily: "Fraunces, Georgia, serif",
                          fontSize: "16px",
                          fontWeight: 700,
                          overflow: "hidden",
                        }}
                      >
                        {initialsOf(profile.name)}
                      </span>
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    hidden
                  />

                  <div>
                    <h2>{profile.name}</h2>
                    <p>Your FitCheck preview profile</p>
                  </div>
                </div>

                <div className="profile-divider"></div>

                <form onSubmit={handleSubmit} noValidate>
                  <div className="profile-field">
                    <label htmlFor="profileName">Name</label>
                    <input
                      type="text"
                      id="profileName"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value);
                        if (errors.name)
                          setErrors((prev) => ({
                            ...prev,
                            name: validateName(event.target.value),
                          }));
                      }}
                      onBlur={() => handleBlur("name")}
                      aria-invalid={Boolean(errors.name)}
                    />
                    {errors.name && (
                      <span className="field-error">{errors.name}</span>
                    )}
                  </div>

                  <div className="profile-field">
                    <label htmlFor="profileEmail">Email</label>
                    <input
                      type="email"
                      id="profileEmail"
                      value={profile.email}
                      disabled
                      readOnly
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="styleGoal">Your style goal</label>
                    <textarea
                      id="styleGoal"
                      rows="4"
                      value={styleGoal}
                      onChange={(event) => {
                        setStyleGoal(event.target.value);
                        if (errors.styleGoal)
                          setErrors((prev) => ({
                            ...prev,
                            styleGoal: validateStyleGoal(event.target.value),
                          }));
                      }}
                      onBlur={() => handleBlur("styleGoal")}
                      aria-invalid={Boolean(errors.styleGoal)}
                    ></textarea>
                    {errors.styleGoal && (
                      <span className="field-error">{errors.styleGoal}</span>
                    )}
                  </div>

                  <div className="aesthetic-field">
                    <label>Favorite aesthetics</label>

                    <div className="aesthetic-options">
                      {AESTHETICS.map((aesthetic) => (
                        <button
                          type="button"
                          key={aesthetic}
                          className={
                            selectedAesthetics.includes(aesthetic)
                              ? "aesthetic-btn selected"
                              : "aesthetic-btn"
                          }
                          aria-pressed={selectedAesthetics.includes(aesthetic)}
                          onClick={() => toggleAesthetic(aesthetic)}
                        >
                          {aesthetic}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="save-profile-btn"
                    disabled={!isFormComplete || !hasChanges || saving}
                  >
                    {saving ? "Saving..." : "Save profile"}
                  </button>
                </form>
              </section>

              <section className="profile-info-column">
                <div className="profile-info-card">
                  <p className="profile-card-label">YOUR STYLE, UNDERSTOOD</p>

                  <h2>
                    Progress looks different on everyone.
                  </h2>

                  <p>
                    Build on the outfits you love. Keep exploring. Your personal
                    style doesn’t need to fit into a single category.
                  </p>

                  <NavLink to="/upload" className="new-look-profile-btn">
                    Add a new look
                  </NavLink>
                </div>

                <div className="profile-info-card saved-card">
                  <h2>Your favorites</h2>
                  {favouritesError ? (
                    <p role="alert">{favouritesError}</p>
                  ) : favouriteCount === null ? (
                    <p>Loading your favorites...</p>
                  ) : (
                    <p>
                      <strong style={{ color: "#8a6a44", fontSize: "24px", fontWeight: 700 }}>
                        {favouriteCount}
                      </strong>{" "}
                      {favouriteCount === 1 ? "look" : "looks"} collected.
                    </p>
                  )}

                  <NavLink to="/favorites" className="direction-link">
                    Explore your next direction
                  </NavLink>
                </div>
              </section>
            </div>
          )
        )}
      </main>
    </div>
  );
}

export default Profile;
