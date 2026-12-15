const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistrationEmail(email) {
  if (!email) {
    return "Email required";
  }

  if (typeof email !== "string") {
    return "Invalid Email";
  }

  if (email.length > 254) {
    return "Email too big";
  }

  if (email.length < 5) {
    return "Email too short";
  }

  if (!emailRegex.test(email)) {
    return "Invalid Email";
  }

  return null;
}
