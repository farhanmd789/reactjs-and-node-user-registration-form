const mongoose = require('mongoose');
const User = require('../models/User');
const { USER_STATUSES } = require('../constants/formOptions');
const { validateUserInput, removeUploadedFile } = require('../utils/validation');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanupNewUpload(file) {
  if (file && file.filename) {
    removeUploadedFile(`/uploads/${file.filename}`);
  }
}

async function getUsers(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : 'All';

    const filter = {};
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ fullName: regex }, { email: regex }];
    }

    if (status && status !== 'All' && USER_STATUSES.includes(status)) {
      filter.status = status;
    }

    const [users, totalCount, activeCount, inactiveCount] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }),
      User.countDocuments(),
      User.countDocuments({ status: 'Active' }),
      User.countDocuments({ status: 'Inactive' }),
    ]);

    return res.json({
      users,
      stats: {
        total: totalCount,
        active: activeCount,
        inactive: inactiveCount,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getUserById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid user ID format.' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({ user });
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { isValid, errors, sanitizedData } = validateUserInput(req.body, req.file, {
      isUpdate: false,
    });

    if (!isValid) {
      cleanupNewUpload(req.file);
      return res.status(400).json({
        message: 'Please fix the validation errors.',
        errors,
      });
    }

    const existingUser = await User.findOne({ email: sanitizedData.email });
    if (existingUser) {
      cleanupNewUpload(req.file);
      return res.status(409).json({
        message: 'Email address is already registered.',
        errors: {
          email: 'This email address is already registered.',
        },
      });
    }

    const profilePicture = req.file ? `/uploads/${req.file.filename}` : '';

    const user = await User.create({
      ...sanitizedData,
      profilePicture,
      status: 'Active',
    });

    return res.status(201).json({
      message: 'User registered successfully.',
      user,
    });
  } catch (err) {
    cleanupNewUpload(req.file);
    if (err && err.code === 11000) {
      return res.status(409).json({
        message: 'Email address is already registered.',
        errors: {
          email: 'This email address is already registered.',
        },
      });
    }
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      cleanupNewUpload(req.file);
      return res.status(400).json({ message: 'Invalid user ID format.' });
    }

    const user = await User.findById(id).select('+password');
    if (!user) {
      cleanupNewUpload(req.file);
      return res.status(404).json({ message: 'User not found.' });
    }

    const { isValid, errors, sanitizedData } = validateUserInput(req.body, req.file, {
      isUpdate: true,
    });

    if (!isValid) {
      cleanupNewUpload(req.file);
      return res.status(400).json({
        message: 'Please fix the validation errors.',
        errors,
      });
    }

    const duplicateEmailUser = await User.findOne({
      email: sanitizedData.email,
      _id: { $ne: id },
    });

    if (duplicateEmailUser) {
      cleanupNewUpload(req.file);
      return res.status(409).json({
        message: 'Email address is already registered.',
        errors: {
          email: 'This email address belongs to another user.',
        },
      });
    }

    const previousPicture = user.profilePicture;
    const removePictureFlag = String(req.body.removeProfilePicture).toLowerCase() === 'true';

    user.fullName = sanitizedData.fullName;
    user.email = sanitizedData.email;
    user.mobile = sanitizedData.mobile;
    user.age = sanitizedData.age;
    user.dateOfBirth = sanitizedData.dateOfBirth;
    user.gender = sanitizedData.gender;
    user.country = sanitizedData.country;
    user.state = sanitizedData.state;
    user.hobbies = sanitizedData.hobbies;
    user.address = sanitizedData.address;
    user.termsAccepted = sanitizedData.termsAccepted;

    if (sanitizedData.password) {
      user.password = sanitizedData.password;
    }

    if (req.file) {
      user.profilePicture = `/uploads/${req.file.filename}`;
    } else if (removePictureFlag) {
      user.profilePicture = '';
    }

    await user.save();

    if ((req.file || removePictureFlag) && previousPicture) {
      removeUploadedFile(previousPicture);
    }

    return res.json({
      message: 'User updated successfully.',
      user: user.toJSON(),
    });
  } catch (err) {
    cleanupNewUpload(req.file);
    if (err && err.code === 11000) {
      return res.status(409).json({
        message: 'Email address is already registered.',
        errors: {
          email: 'This email address is already registered.',
        },
      });
    }
    next(err);
  }
}

async function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid user ID format.' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const requestedStatus = req.body && req.body.status;
    let nextStatus;

    if (requestedStatus !== undefined) {
      if (!USER_STATUSES.includes(requestedStatus)) {
        return res.status(400).json({
          message: 'Status must be either Active or Inactive.',
        });
      }
      nextStatus = requestedStatus;
    } else {
      nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    }

    user.status = nextStatus;
    await user.save();

    return res.json({
      message: `User account ${nextStatus === 'Active' ? 'activated' : 'deactivated'} successfully.`,
      user,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid user ID format.' });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.profilePicture) {
      removeUploadedFile(user.profilePicture);
    }

    return res.json({
      message: 'User deleted successfully.',
      deletedId: id,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
};
