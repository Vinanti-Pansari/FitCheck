import { Fragment, useState } from "react";
import { FiMail, FiPhone, FiMapPin, FiShare2 } from "react-icons/fi";
import { FaInstagram, FaXTwitter, FaYoutube, FaLinkedinIn } from "react-icons/fa6";
import { validateContact, CONTACT_LIMITS } from "../../services/contactValidation";
import { sendContactMessage } from "../../services/contactApi";
import { trackEvent } from "../../services/analytics";
import { useToast } from "../../components/Toast";
import "./Contact.css";

// Contact details shown on the page. Change them here.
const contactInfo = {
  email: "hello@fitcheck.com",
  phone: "+1 000 000 0000",
  location: "San Francisco, CA",
};

const socialLinks = [
  { label: "Instagram", href: "#instagram", Icon: FaInstagram },
  { label: "X", href: "#twitter", Icon: FaXTwitter },
  { label: "YouTube", href: "#youtube", Icon: FaYoutube },
  { label: "LinkedIn", href: "#linkedin", Icon: FaLinkedinIn },
];

const emptyForm = { name: "", email: "", subject: "", message: "" };

// The backend receives the readable subject, not the select's internal value
const SUBJECT_LABELS = {
  general: "General question",
  feedback: "Feedback",
  support: "Support",
};

const PUNCHLINE_WORDS = ["Good", " ", "People", " ", "Great", " ", "Style"];

function Contact() {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [hearts, setHearts] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const { showToast } = useToast();

  // Each click floats a heart up from the punchline, then removes it
  const sendHeart = () => {
    trackEvent("contact_heart_sent");
    const id = `${Date.now()}-${Math.random()}`;
    const dx = Math.round(Math.random() * 60 - 30);
    setHearts((prev) => [...prev, { id, dx }]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((heart) => heart.id !== id));
    }, 900);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    // Re-check a field once the user has left it, so errors clear as they type
    if (touched[name]) {
      setErrors(validateContact(nextValues));
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors(validateContact(values));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSending) return;

    const nextErrors = validateContact(values);
    setErrors(nextErrors);
    setTouched({ name: true, email: true, subject: true, message: true });

    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      trackEvent("contact_validation_failed", { field: firstInvalid });
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setIsSending(true);
    try {
      await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: SUBJECT_LABELS[values.subject] || values.subject,
        message: values.message.trim(),
      });
      trackEvent("contact_submitted");
      showToast("Your message has been sent!", "success");
      setValues(emptyForm);
      setErrors({});
      setTouched({});
    } catch (error) {
      trackEvent("contact_submit_failed");
      showToast(error.message || "Something went wrong. Please try again.", "error");
    } finally {
      setIsSending(false);
    }
  };

  // Shows an error only after the user has touched the field or tried to submit
  const showError = (field) => (touched[field] && errors[field] ? errors[field] : null);

  return (
    <main className="contact-page">
      <div className="contact-container">
        <section className="contact-info">
          <p className="contact-eyebrow">GET IN TOUCH</p>

          <h1>
            Let’s
            <br />
            Connect.
          </h1>

          <p className="contact-description">
            Have a question, suggestion or just want to say hi? We’d love to
            hear from you.
          </p>

          <div className="contact-details">
            <div className="contact-detail">
              <span className="contact-icon">
                <FiMail size={18} aria-hidden="true" />
              </span>
              <div>
                <strong>Email</strong>
                <p>{contactInfo.email}</p>
              </div>
            </div>

            <div className="contact-detail">
              <span className="contact-icon">
                <FiPhone size={18} aria-hidden="true" />
              </span>
              <div>
                <strong>Phone</strong>
                <p>{contactInfo.phone}</p>
              </div>
            </div>

            <div className="contact-detail">
              <span className="contact-icon">
                <FiMapPin size={18} aria-hidden="true" />
              </span>
              <div>
                <strong>Location</strong>
                <p>{contactInfo.location}</p>
              </div>
            </div>

            <div className="contact-detail">
              <span className="contact-icon">
                <FiShare2 size={18} aria-hidden="true" />
              </span>
              <div>
                <strong>Follow Us</strong>
                <div className="social-links">
                  {socialLinks.map(({ label, href, Icon }) => (
                    <a key={label} href={href} aria-label={label}>
                      <Icon aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="contact-form-card">
          <h2>Send Us a Message</h2>

          <form onSubmit={handleSubmit} noValidate>
            <div className="contact-form-group">
              <label htmlFor="name">Your Name</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="John Doe"
                autoComplete="name"
                maxLength={CONTACT_LIMITS.nameMax}
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(showError("name"))}
                aria-describedby={showError("name") ? "name-error" : undefined}
              />
              {showError("name") && (
                <p className="field-error" id="name-error">{showError("name")}</p>
              )}
            </div>

            <div className="contact-form-group">
              <label htmlFor="email">Your Email</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={CONTACT_LIMITS.emailMax}
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(showError("email"))}
                aria-describedby={showError("email") ? "email-error" : undefined}
              />
              {showError("email") && (
                <p className="field-error" id="email-error">{showError("email")}</p>
              )}
            </div>

            <div className="contact-form-group">
              <label htmlFor="subject">Subject</label>
              <select
                id="subject"
                name="subject"
                value={values.subject}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(showError("subject"))}
                aria-describedby={showError("subject") ? "subject-error" : undefined}
              >
                <option value="" disabled>
                  How can we help?
                </option>
                <option value="general">General question</option>
                <option value="feedback">Feedback</option>
                <option value="support">Support</option>
              </select>
              {showError("subject") && (
                <p className="field-error" id="subject-error">{showError("subject")}</p>
              )}
            </div>

            <div className="contact-form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                rows="4"
                placeholder="Type your message here..."
                maxLength={CONTACT_LIMITS.messageMax}
                value={values.message}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(showError("message"))}
                aria-describedby={showError("message") ? "message-error" : undefined}
              ></textarea>
              {showError("message") && (
                <p className="field-error" id="message-error">{showError("message")}</p>
              )}
            </div>

            <button type="submit" className="send-message-btn" disabled={isSending}>
              {isSending ? "Sending..." : "Send Message"}
            </button>
          </form>

          <p className="response-time">
            We usually respond within 24 hours.
          </p>

          <p className="punchline">
            {PUNCHLINE_WORDS.map((word, i) => (
              <Fragment key={word}>
                <span className="punchline-word" style={{ "--i": i }}>
                  {word}
                </span>
                {i < PUNCHLINE_WORDS.length - 1 && " "}
              </Fragment>
            ))}{" "}
            <button
              type="button"
              className="punchline-heart"
              onClick={sendHeart}
              aria-label="Send some love"
            >
              ♥
            </button>
            {hearts.map(({ id, dx }) => (
              <span
                key={id}
                className="punchline-float"
                style={{ "--dx": `${dx}px` }}
                aria-hidden="true"
              >
                ♥
              </span>
            ))}
          </p>
        </section>
      </div>
    </main>
  );
}

export default Contact;
