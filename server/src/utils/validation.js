const fs = require('fs');
const path = require('path');
const {
  COUNTRIES_STATES,
  GENDERS,
  HOBBIES,
  ALLOWED_IMAGE_TYPES,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
} = require('../constants/formOptions');

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const NAME_REGEX = /^[a-zA-Z\s.'-]+$/;
const MOBILE_REGEX = /^\+?[1-9]\d{9,14}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function calculateAgeFromDOB(dobDate) {
  const today = new Date();
  let age = today.getFullYear() - dobDate.getFullYear();
  const monthDiff = today.getMonth() - dobDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dobDate.getDate())) {
    age -= 1;
  }
  return age;
}

function parseHobbies(rawHobbies) {
  if (Array.isArray(rawHobbies)) {
    return rawHobbies.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof rawHobbies === 'string') {
    const trimmed = rawHobbies.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch (_e) {
        // Fall through to comma-separated parsing
      }
    }
    return trimmed
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function parseBoolean(val) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') return val.toLowerCase() === 'true';
  return false;
}

function validateUserInput(body, file, { isUpdate = false } = {}) {
  const errors = {};

  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 80) {
    errors.fullName = 'Full name must be between 2 and 80 characters.';
  } else if (!NAME_REGEX.test(fullName)) {
    errors.fullName = 'Full name can only contain letters, spaces, periods, hyphens, and apostrophes.';
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

  if (!isUpdate || password.length > 0 || confirmPassword.length > 0) {
    if (!password) {
      errors.password = 'Password is required.';
    } else if (!PASSWORD_REGEX.test(password)) {
      errors.password = 'Password must be at least 8 characters and include uppercase, lowercase, and a number.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm password is required.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  const rawMobile = typeof body.mobile === 'string' ? body.mobile.replace(/[\s()-]/g, '').trim() : '';
  if (!rawMobile) {
    errors.mobile = 'Mobile number is required.';
  } else if (!MOBILE_REGEX.test(rawMobile)) {
    errors.mobile = 'Enter a valid 10 to 15 digit mobile number (optional + prefix).';
  }

  const dobStr = typeof body.dateOfBirth === 'string' ? body.dateOfBirth.trim() : '';
  let parsedDob = null;
  let calculatedAge = null;

  if (!dobStr) {
    errors.dateOfBirth = 'Date of birth is required.';
  } else {
    parsedDob = new Date(dobStr);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (Number.isNaN(parsedDob.getTime())) {
      errors.dateOfBirth = 'Please enter a valid date of birth.';
    } else if (parsedDob > today) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.';
    } else {
      calculatedAge = calculateAgeFromDOB(parsedDob);
      if (calculatedAge < 18 || calculatedAge > 120) {
        errors.dateOfBirth = 'User must be between 18 and 120 years old.';
      }
    }
  }

  const ageRaw = body.age !== undefined && body.age !== null ? String(body.age).trim() : '';
  const parsedAge = Number(ageRaw);
  if (!ageRaw) {
    errors.age = 'Age is required.';
  } else if (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 120) {
    errors.age = 'Age must be a whole number between 18 and 120.';
  } else if (calculatedAge !== null && parsedAge !== calculatedAge) {
    errors.age = `Age (${parsedAge}) does not match the selected date of birth (${calculatedAge} years).`;
  }

  const gender = typeof body.gender === 'string' ? body.gender.trim() : '';
  if (!gender) {
    errors.gender = 'Please select a gender.';
  } else if (!GENDERS.includes(gender)) {
    errors.gender = 'Selected gender is invalid.';
  }

  const country = typeof body.country === 'string' ? body.country.trim() : '';
  const state = typeof body.state === 'string' ? body.state.trim() : '';

  if (!country) {
    errors.country = 'Please select a country.';
  } else if (!Object.prototype.hasOwnProperty.call(COUNTRIES_STATES, country)) {
    errors.country = 'Selected country is invalid.';
  }

  if (!state) {
    errors.state = 'Please select a state.';
  } else if (country && COUNTRIES_STATES[country] && !COUNTRIES_STATES[country].includes(state)) {
    errors.state = `Selected state is not valid for ${country}.`;
  }

  const hobbies = parseHobbies(body.hobbies);
  if (hobbies.length === 0) {
    errors.hobbies = 'Select at least one hobby or interest.';
  } else if (hobbies.some((hobby) => !HOBBIES.includes(hobby))) {
    errors.hobbies = 'One or more selected hobbies are invalid.';
  }

  const address = typeof body.address === 'string' ? body.address.trim() : '';
  if (!address) {
    errors.address = 'Address is required.';
  } else if (address.length < 10 || address.length > 500) {
    errors.address = 'Address must be between 10 and 500 characters.';
  }

  const termsAccepted = parseBoolean(body.termsAccepted);
  if (!termsAccepted) {
    errors.termsAccepted = 'You must accept the Terms and Conditions.';
  }

  if (file) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      errors.profilePicture = 'Profile picture must be a JPG, PNG, or WEBP image.';
    } else if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.profilePicture = `Profile picture must be ${MAX_FILE_SIZE_MB}MB or smaller.`;
    }
  }

  const sanitizedData = {
    fullName,
    email,
    mobile: rawMobile,
    age: parsedAge,
    dateOfBirth: parsedDob,
    gender,
    country,
    state,
    hobbies,
    address,
    termsAccepted,
  };

  if (password) {
    sanitizedData.password = password;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitizedData,
  };
}

function removeUploadedFile(relativePath) {
  if (!relativePath) return;
  const filename = path.basename(relativePath);
  const fullPath = path.resolve(__dirname, '../../uploads', filename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) {
        console.warn(`Failed to delete file ${fullPath}:`, err.message);
      }
    });
  }
}

module.exports = {
  validateUserInput,
  removeUploadedFile,
};
