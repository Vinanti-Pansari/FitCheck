import React, { useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import "./Profile.css";
import { trackEvent } from "../../services/analytics";

import { modelOne as profileImage } from "../../assets";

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
  const [selectedAesthetic, setSelectedAesthetic] =
    useState("Minimalist");
  const [name, setName] = useState("Sammy Butler");
  const [styleGoal, setStyleGoal] = useState(
    "Build a more intentional everyday wardrobe"
  );
  const [errors, setErrors] = useState({});
  const [avatarUrl, setAvatarUrl] = useState(profileImage);
  const fileInputRef = useRef(null);

  const handleAvatarChange = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    trackEvent("profile_avatar_changed", { file_type: file.type });
    setAvatarUrl(URL.createObjectURL(file));
  };

  const aesthetics = [
    "Casual",
    "Streetwear",
    "Formal",
    "Vintage",
    "Minimalist",
  ];

  const isFormComplete =
    !validateName(name) && !validateStyleGoal(styleGoal);

  const handleBlur = (field) => {
    const message =
      field === "name" ? validateName(name) : validateStyleGoal(styleGoal);
    setErrors((prev) => ({ ...prev, [field]: message }));
  };

  const handleSubmit = (event) => {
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

    trackEvent("profile_saved", { aesthetic: selectedAesthetic });
    alert("Profile saved successfully!");
  };

  return (
    <div className="profile-page">
      <Sidebar />

      <main className="profile-content">
        <header className="profile-header">
          <h1>Your Profile</h1>
          <p>A style space that feels personal.</p>
        </header>

        <div className="profile-layout">
          <section className="profile-form-card">
            <div className="profile-user-heading">
              <button
                type="button"
                className="profile-avatar-btn"
                disabled={!isFormComplete}
                onClick={() => fileInputRef.current.click()}
                aria-label="Change profile photo"
              >
                <img src={avatarUrl} alt="Sammy Butler" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                hidden
              />

              <div>
                <h2>Sammy Butler</h2>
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
                  defaultValue="you@example.com"
                  disabled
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
                  {aesthetics.map((aesthetic) => (
                    <button
                      type="button"
                      key={aesthetic}
                      className={
                        selectedAesthetic === aesthetic
                          ? "aesthetic-btn selected"
                          : "aesthetic-btn"
                      }
                      onClick={() => {
                        setSelectedAesthetic(aesthetic);
                        trackEvent("profile_aesthetic_selected", { aesthetic });
                      }}
                    >
                      {aesthetic}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="save-profile-btn"
                disabled={!isFormComplete}
              >
                Save profile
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
              <p>0 looks collected in this session.</p>

              <NavLink to="/favorites" className="direction-link">
                Explore your next direction
              </NavLink>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Profile;
