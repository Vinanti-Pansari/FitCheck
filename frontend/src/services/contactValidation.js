// Validation rules for the Contact form. Pure logic only, no UI.

const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 60,
  emailMax: 254,
  messageMin: 10,
  messageMax: 1000,
};

/**
 * Checks the contact form values.
 * Returns an object of error messages keyed by field name.
 * An empty object means the form is valid.
 */
export const validateContact = (values) => {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = "Please enter your name.";
  } else if (name.length < CONTACT_LIMITS.nameMin) {
    errors.name = `Name must be at least ${CONTACT_LIMITS.nameMin} characters.`;
  } else if (name.length > CONTACT_LIMITS.nameMax) {
    errors.name = `Name must be ${CONTACT_LIMITS.nameMax} characters or fewer.`;
  } else if (!NAME_PATTERN.test(name)) {
    errors.name = "Name can only contain letters, spaces, apostrophes, periods and hyphens.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (email.length > CONTACT_LIMITS.emailMax || !EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address, like name@example.com.";
  }

  if (!values.subject) {
    errors.subject = "Please choose a subject.";
  }

  if (!message) {
    errors.message = "Please enter a message.";
  } else if (message.length < CONTACT_LIMITS.messageMin) {
    errors.message = `Message must be at least ${CONTACT_LIMITS.messageMin} characters.`;
  } else if (message.length > CONTACT_LIMITS.messageMax) {
    errors.message = `Message must be ${CONTACT_LIMITS.messageMax} characters or fewer.`;
  }

  return errors;
};

export default validateContact;
