import {
  ALLOWED_IMAGE_TYPES,
  COUNTRIES_STATES,
  GENDERS,
  HOBBIES,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
} from '../constants/formOptions.js';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const NAME_REGEX = /^[a-zA-Z\s.'-]+$/;
const MOBILE_REGEX = /^\+?[1-9]\d{9,14}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export function calculateAgeFromDOB(dobStr) {
  if (!dobStr) return null;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

export function validateProfileFile(file) {
  if (!file) return '';
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Profile picture must be a JPG, PNG, or WEBP image.';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `Profile picture must be ${MAX_FILE_SIZE_MB}MB or smaller.`;
  }
  return '';
}

export function validateRegistrationForm(values, profileFile, { isEdit = false } = {}) {
  const errors = {};

  const fullName = (values.fullName || '').trim();
  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 80) {
    errors.fullName = 'Full name must be between 2 and 80 characters.';
  } else if (!NAME_REGEX.test(fullName)) {
    errors.fullName = 'Full name can only contain letters, spaces, periods, hyphens, and apostrophes.';
  }

  const email = (values.email || '').trim();
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const password = values.password || '';
  const confirmPassword = values.confirmPassword || '';
  if (!isEdit || password.length > 0 || confirmPassword.length > 0) {
    if (!password) {
      errors.password = 'Password is required.';
    } else if (!PASSWORD_REGEX.test(password)) {
      errors.password = 'Password must be at least 8 characters with uppercase, lowercase, and a number.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm password is required.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  const cleanedMobile = (values.mobile || '').replace(/[\s()-]/g, '').trim();
  if (!cleanedMobile) {
    errors.mobile = 'Mobile number is required.';
  } else if (!MOBILE_REGEX.test(cleanedMobile)) {
    errors.mobile = 'Enter a valid 10 to 15 digit mobile number (optional + prefix).';
  }

  const dobStr = (values.dateOfBirth || '').trim();
  let calculatedAge = null;
  if (!dobStr) {
    errors.dateOfBirth = 'Date of birth is required.';
  } else {
    const dob = new Date(dobStr);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (Number.isNaN(dob.getTime())) {
      errors.dateOfBirth = 'Please enter a valid date of birth.';
    } else if (dob > today) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.';
    } else {
      calculatedAge = calculateAgeFromDOB(dobStr);
      if (calculatedAge < 18 || calculatedAge > 120) {
        errors.dateOfBirth = 'User must be between 18 and 120 years old.';
      }
    }
  }

  const ageStr = values.age !== undefined && values.age !== null ? String(values.age).trim() : '';
  const ageNum = Number(ageStr);
  if (!ageStr) {
    errors.age = 'Age is required.';
  } else if (!Number.isInteger(ageNum) || ageNum < 18 || ageNum > 120) {
    errors.age = 'Age must be a whole number between 18 and 120.';
  } else if (calculatedAge !== null && ageNum !== calculatedAge) {
    errors.age = `Age (${ageNum}) must match date of birth (${calculatedAge} years).`;
  }

  if (!values.gender) {
    errors.gender = 'Please select a gender.';
  } else if (!GENDERS.includes(values.gender)) {
    errors.gender = 'Selected gender is invalid.';
  }

  if (!values.country) {
    errors.country = 'Please select a country.';
  } else if (!Object.prototype.hasOwnProperty.call(COUNTRIES_STATES, values.country)) {
    errors.country = 'Selected country is invalid.';
  }

  if (!values.state) {
    errors.state = 'Please select a state.';
  } else if (
    values.country &&
    COUNTRIES_STATES[values.country] &&
    !COUNTRIES_STATES[values.country].includes(values.state)
  ) {
    errors.state = `Selected state is not valid for ${values.country}.`;
  }

  const hobbies = Array.isArray(values.hobbies) ? values.hobbies : [];
  if (hobbies.length === 0) {
    errors.hobbies = 'Select at least one hobby or interest.';
  } else if (hobbies.some((item) => !HOBBIES.includes(item))) {
    errors.hobbies = 'One or more selected hobbies are invalid.';
  }

  const address = (values.address || '').trim();
  if (!address) {
    errors.address = 'Address is required.';
  } else if (address.length < 10 || address.length > 500) {
    errors.address = 'Address must be between 10 and 500 characters.';
  }

  if (!values.termsAccepted) {
    errors.termsAccepted = 'You must accept the Terms and Conditions.';
  }

  const fileError = validateProfileFile(profileFile);
  if (fileError) {
    errors.profilePicture = fileError;
  }

  return errors;
}
