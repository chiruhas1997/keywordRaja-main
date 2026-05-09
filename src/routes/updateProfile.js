const express = require('express');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

// List of valid default avatar URLs for validation
const defaultAvatars = [
  "https://api.dicebear.com/6.x/avataaars/svg?seed=1",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=2",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=3",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=4",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=5",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=6",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=7",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=8",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=9",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=10",
];

// @route   PUT /api/users/profile
// @desc    Update user profile with Base64 image or default avatar URL
// @access  Private
router.put('/profile', protect, upload.single('profileImage'), asyncHandler(async (req, res) => {    
    // Check if a file was uploaded and validate its size (5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (req.file && req.file.size > maxSize) {
        return res.status(400).json({ message: "File size must be less than 5MB" });
    }

    const { firstName, lastName, username, email, phoneNumber, country, profileImage } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    // Check for unique email
    if (email && email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
            return res.status(400).json({ message: 'Email already exists' });
        }
        user.email = email;
    }

    // Check for unique username
    if (username && username !== user.username) {
        const usernameExists = await User.findOne({ username });
        if (usernameExists) {
            return res.status(400).json({ message: 'Username already taken' });
        }
        user.username = username;
    }

    // Update other fields
    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.phoneNumber = phoneNumber || user.phoneNumber;
    user.country = country || user.country;

    // Handle profileImage: Either a file (Base64) or a default avatar URL
    if (req.file) {
        // If a file is uploaded, convert to Base64
        user.profileImage = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    } else if (profileImage) {
        // If a URL is provided, validate it's a default avatar URL
        if (!defaultAvatars.includes(profileImage)) {
            return res.status(400).json({ message: 'Invalid avatar URL' });
        }
        user.profileImage = profileImage; // Store the default avatar URL
    }

    const updatedUser = await user.save();

    res.status(200).json({
        message: 'Profile updated successfully',
        updatedUser: {
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            username: updatedUser.username,
            email: updatedUser.email,
            phoneNumber: updatedUser.phoneNumber,
            isAdmin: updatedUser.isAdmin,
            country: updatedUser.country,
            profileImage: updatedUser.profileImage 
        }
    });
}));

module.exports = router;