import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw, Save, Upload, UserPlus, X } from 'lucide-react';
import {
  COUNTRIES_STATES,
  GENDERS,
  HOBBIES,
  MAX_FILE_SIZE_MB,
} from '../constants/formOptions';
import {
  calculateAgeFromDOB,
  validateProfileFile,
  validateRegistrationForm,
} from '../utils/validation';
import { resolveAssetUrl } from '../api/usersApi';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  mobile: '',
  age: '',
  dateOfBirth: '',
  gender: '',
  country: '',
  state: '',
  hobbies: [],
  address: '',
  termsAccepted: false,
};

function formatDateForInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

function mapUserToFormValues(user) {
  if (!user) return { ...EMPTY_FORM };
  return {
    fullName: user.fullName || '',
    email: user.email || '',
    password: '',
    confirmPassword: '',
    mobile: user.mobile || '',
    age: user.age !== undefined && user.age !== null ? String(user.age) : '',
    dateOfBirth: formatDateForInput(user.dateOfBirth),
    gender: user.gender || '',
    country: user.country || '',
    state: user.state || '',
    hobbies: Array.isArray(user.hobbies) ? [...user.hobbies] : [],
    address: user.address || '',
    termsAccepted: Boolean(user.termsAccepted),
  };
}

export default function UserRegistrationForm({
  editingUser,
  isSubmitting,
  serverFieldErrors,
  onSubmit,
  onCancelEdit,
}) {
  const isEditMode = Boolean(editingUser);

  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [profileFile, setProfileFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [removeExistingPicture, setRemoveExistingPicture] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (editingUser) {
      setValues(mapUserToFormValues(editingUser));
      setProfileFile(null);
      setPreviewUrl(editingUser.profilePicture ? resolveAssetUrl(editingUser.profilePicture) : '');
      setRemoveExistingPicture(false);
      setErrors({});
      if (fileInputRef.current) fileInputRef.current.value = '';
    } else {
      setValues({ ...EMPTY_FORM });
      setProfileFile(null);
      setPreviewUrl('');
      setRemoveExistingPicture(false);
      setErrors({});
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [editingUser]);

  useEffect(() => {
    if (serverFieldErrors && Object.keys(serverFieldErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const availableStates = values.country ? COUNTRIES_STATES[values.country] || [] : [];

  function clearFieldError(fieldName) {
    setErrors((prev) => {
      if (!prev[fieldName]) return prev;
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
  }

  function handleInputChange(e) {
    const { name, value, type, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setValues((prev) => {
      const updated = { ...prev, [name]: nextValue };

      if (name === 'country') {
        updated.state = '';
        clearFieldError('state');
      }

      if (name === 'dateOfBirth' && value) {
        const computedAge = calculateAgeFromDOB(value);
        if (computedAge !== null && computedAge >= 0 && computedAge <= 150) {
          updated.age = String(computedAge);
          clearFieldError('age');
        }
      }

      return updated;
    });

    clearFieldError(name);
  }

  function handleHobbyToggle(hobby) {
    setValues((prev) => {
      const exists = prev.hobbies.includes(hobby);
      const nextHobbies = exists
        ? prev.hobbies.filter((item) => item !== hobby)
        : [...prev.hobbies, hobby];
      return { ...prev, hobbies: nextHobbies };
    });
    clearFieldError('hobbies');
  }

  function handleFileChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const fileErr = validateProfileFile(file);
    if (fileErr) {
      setErrors((prev) => ({ ...prev, profilePicture: fileErr }));
      setProfileFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setProfileFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveExistingPicture(false);
    clearFieldError('profilePicture');
  }

  function handleRemovePicture() {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setProfileFile(null);
    setPreviewUrl('');
    setRemoveExistingPicture(true);
    clearFieldError('profilePicture');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleReset() {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    if (isEditMode) {
      setValues(mapUserToFormValues(editingUser));
      setPreviewUrl(editingUser.profilePicture ? resolveAssetUrl(editingUser.profilePicture) : '');
      setRemoveExistingPicture(false);
    } else {
      setValues({ ...EMPTY_FORM });
      setPreviewUrl('');
      setRemoveExistingPicture(false);
    }

    setProfileFile(null);
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validateRegistrationForm(values, profileFile, {
      isEdit: isEditMode,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const success = await onSubmit(values, profileFile, removeExistingPicture);
    if (success && !isEditMode) {
      handleReset();
    }
  }

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <section className="card form-card" aria-labelledby="registration-form-heading">
      <div className="card-header">
        <div>
          <h2 id="registration-form-heading" className="card-title">
            {isEditMode ? `Edit User: ${editingUser.fullName}` : 'User Registration Form'}
          </h2>
          <p className="card-subtitle">
            {isEditMode
              ? 'Modify user details below and click Update User to save changes to MongoDB.'
              : 'Complete all required fields to register a new user account.'}
          </p>
        </div>
        {isEditMode && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancelEdit}
            disabled={isSubmitting}
          >
            <X size={15} />
            Cancel Edit
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="registration-form">
        <div className="form-grid">
          {/* Full Name */}
          <div className="form-group">
            <label htmlFor="fullName" className="form-label">
              Full Name <span className="required-mark">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
              placeholder="e.g. Aarav Sharma"
              value={values.fullName}
              onChange={handleInputChange}
              disabled={isSubmitting}
            />
            {errors.fullName && <span className="field-error">{errors.fullName}</span>}
          </div>

          {/* Email Address */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address <span className="required-mark">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              placeholder="e.g. aarav.sharma@example.com"
              value={values.email}
              onChange={handleInputChange}
              disabled={isSubmitting}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password {!isEditMode && <span className="required-mark">*</span>}
              {isEditMode && <span className="optional-hint">(Leave blank to keep existing)</span>}
            </label>
            <div className="input-with-icon">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                placeholder={isEditMode ? 'Enter new password (optional)' : 'Min 8 chars, A-Z, a-z, 0-9'}
                value={values.password}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="icon-toggle-btn"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password {!isEditMode && <span className="required-mark">*</span>}
            </label>
            <div className="input-with-icon">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                placeholder="Re-enter password"
                value={values.confirmPassword}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="icon-toggle-btn"
                onClick={() => setShowConfirmPassword((s) => !s)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
          </div>

          {/* Mobile Number */}
          <div className="form-group">
            <label htmlFor="mobile" className="form-label">
              Mobile Number <span className="required-mark">*</span>
            </label>
            <input
              id="mobile"
              name="mobile"
              type="tel"
              className={`form-control ${errors.mobile ? 'is-invalid' : ''}`}
              placeholder="e.g. +919876543210 or 9876543210"
              value={values.mobile}
              onChange={handleInputChange}
              disabled={isSubmitting}
            />
            {errors.mobile && <span className="field-error">{errors.mobile}</span>}
          </div>

          {/* Date of Birth */}
          <div className="form-group">
            <label htmlFor="dateOfBirth" className="form-label">
              Date of Birth <span className="required-mark">*</span>
            </label>
            <input
              id="dateOfBirth"
              name="dateOfBirth"
              type="date"
              max={todayIso}
              className={`form-control ${errors.dateOfBirth ? 'is-invalid' : ''}`}
              value={values.dateOfBirth}
              onChange={handleInputChange}
              disabled={isSubmitting}
            />
            {errors.dateOfBirth && <span className="field-error">{errors.dateOfBirth}</span>}
          </div>

          {/* Age */}
          <div className="form-group">
            <label htmlFor="age" className="form-label">
              Age <span className="required-mark">*</span>
            </label>
            <input
              id="age"
              name="age"
              type="number"
              min="18"
              max="120"
              className={`form-control ${errors.age ? 'is-invalid' : ''}`}
              placeholder="18 - 120"
              value={values.age}
              onChange={handleInputChange}
              disabled={isSubmitting}
            />
            {errors.age && <span className="field-error">{errors.age}</span>}
          </div>

          {/* Gender */}
          <div className="form-group">
            <span className="form-label">
              Gender <span className="required-mark">*</span>
            </span>
            <div className={`radio-group ${errors.gender ? 'is-invalid-group' : ''}`}>
              {GENDERS.map((option) => (
                <label key={option} className="choice-pill">
                  <input
                    type="radio"
                    name="gender"
                    value={option}
                    checked={values.gender === option}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            {errors.gender && <span className="field-error">{errors.gender}</span>}
          </div>

          {/* Country */}
          <div className="form-group">
            <label htmlFor="country" className="form-label">
              Country <span className="required-mark">*</span>
            </label>
            <select
              id="country"
              name="country"
              className={`form-control ${errors.country ? 'is-invalid' : ''}`}
              value={values.country}
              onChange={handleInputChange}
              disabled={isSubmitting}
            >
              <option value="">Select Country</option>
              {Object.keys(COUNTRIES_STATES).map((countryName) => (
                <option key={countryName} value={countryName}>
                  {countryName}
                </option>
              ))}
            </select>
            {errors.country && <span className="field-error">{errors.country}</span>}
          </div>

          {/* State */}
          <div className="form-group">
            <label htmlFor="state" className="form-label">
              State / Province <span className="required-mark">*</span>
            </label>
            <select
              id="state"
              name="state"
              className={`form-control ${errors.state ? 'is-invalid' : ''}`}
              value={values.state}
              onChange={handleInputChange}
              disabled={isSubmitting || !values.country}
            >
              <option value="">{values.country ? 'Select State' : 'Select Country first'}</option>
              {availableStates.map((stateName) => (
                <option key={stateName} value={stateName}>
                  {stateName}
                </option>
              ))}
            </select>
            {errors.state && <span className="field-error">{errors.state}</span>}
          </div>

          {/* Hobbies/Interests */}
          <div className="form-group form-group--full">
            <span className="form-label">
              Hobbies / Interests <span className="required-mark">*</span>
            </span>
            <div className={`checkbox-grid ${errors.hobbies ? 'is-invalid-group' : ''}`}>
              {HOBBIES.map((hobby) => {
                const checked = values.hobbies.includes(hobby);
                return (
                  <label key={hobby} className={`choice-pill ${checked ? 'is-checked' : ''}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleHobbyToggle(hobby)}
                      disabled={isSubmitting}
                    />
                    <span>{hobby}</span>
                  </label>
                );
              })}
            </div>
            {errors.hobbies && <span className="field-error">{errors.hobbies}</span>}
          </div>

          {/* Profile Picture */}
          <div className="form-group form-group--full">
            <label htmlFor="profilePicture" className="form-label">
              Profile Picture <span className="optional-hint">(JPG, PNG, WEBP up to {MAX_FILE_SIZE_MB}MB)</span>
            </label>
            <div className="file-upload-row">
              <div className="file-upload-controls">
                <label htmlFor="profilePicture" className="btn btn-secondary btn-sm file-trigger">
                  <Upload size={15} />
                  {previewUrl ? 'Change Picture' : 'Upload Picture'}
                </label>
                <input
                  ref={fileInputRef}
                  id="profilePicture"
                  name="profilePicture"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={isSubmitting}
                  className="sr-only-input"
                />
                {profileFile && (
                  <span className="file-meta">
                    {profileFile.name} ({(profileFile.size / 1024).toFixed(0)} KB)
                  </span>
                )}
                {previewUrl && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm text-danger"
                    onClick={handleRemovePicture}
                    disabled={isSubmitting}
                  >
                    Remove
                  </button>
                )}
              </div>

              {previewUrl && (
                <div className="image-preview-box">
                  <img src={previewUrl} alt="Profile preview" className="image-preview" />
                </div>
              )}
            </div>
            {errors.profilePicture && <span className="field-error">{errors.profilePicture}</span>}
          </div>

          {/* Address */}
          <div className="form-group form-group--full">
            <div className="label-row">
              <label htmlFor="address" className="form-label">
                Address <span className="required-mark">*</span>
              </label>
              <span className="char-count">{values.address.length}/500</span>
            </div>
            <textarea
              id="address"
              name="address"
              rows={3}
              className={`form-control ${errors.address ? 'is-invalid' : ''}`}
              placeholder="Enter street address, city, postal code..."
              value={values.address}
              onChange={handleInputChange}
              disabled={isSubmitting}
            />
            {errors.address && <span className="field-error">{errors.address}</span>}
          </div>

          {/* Terms and Conditions */}
          <div className="form-group form-group--full">
            <label className="terms-label">
              <input
                id="termsAccepted"
                name="termsAccepted"
                type="checkbox"
                checked={values.termsAccepted}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              <span>
                I agree to the <strong>Terms and Conditions</strong> and confirm that the information provided is accurate.{' '}
                <span className="required-mark">*</span>
              </span>
            </label>
            {errors.termsAccepted && <span className="field-error">{errors.termsAccepted}</span>}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isEditMode ? <Save size={16} /> : <UserPlus size={16} />}
            {isSubmitting
              ? isEditMode
                ? 'Updating...'
                : 'Registering...'
              : isEditMode
                ? 'Update User'
                : 'Register User'}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </form>
    </section>
  );
}
