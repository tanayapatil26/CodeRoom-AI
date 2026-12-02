
const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const User = require('../models/User');
const validate = require('../middleware/validate');
const { signToken, requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiters');
const { wrap } = require('../utils/helpers');

const router = express.Router();

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
});

const avatarFor = (name) =>
  `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}`;

// SIGNUP
router.post(
  '/signup',
  authLimiter,
  validate(signupSchema),
  wrap(async (req, res) => {
    const { name, email, password } = req.body;

    if (await User.findOne({ email: email.toLowerCase() })) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      passwordHash,
      avatar: avatarFor(name),
    });

    res.status(201).json({ token: signToken(user._id, user.tokenVersion), user: user.toPublic() });
  })
);

// LOGIN
router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  wrap(async (req, res) => {
    const user = await User.findOne({ email: req.body.email.toLowerCase() });
    const ok = user && (await bcrypt.compare(req.body.password, user.passwordHash));

    if (!ok) {
      return res.status(401).json({ error: 'Email or password is incorrect' });
    }

    res.json({ token: signToken(user._id, user.tokenVersion), user: user.toPublic() });
  })
);

// FORGOT PASSWORD
router.post(
  '/forgot-password',
  authLimiter,
  validate(forgotPasswordSchema),
  wrap(async (req, res) => {
    const genericMessage =
      'If an account exists with that email, a password reset link will be sent.';

    const user = await User.findOne({
      email: req.body.email.toLowerCase(),
    });

    if (!user) return res.json({ message: genericMessage });

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    try {
      const resetUrl = new URL(process.env.PASSWORD_RESET_URL);
      resetUrl.searchParams.set('token', resetToken);

      const safeName = user.name.replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char]);

      const emailResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          sender: {
            name: process.env.MAIL_FROM_NAME || 'CodeRoom AI',
            email: process.env.MAIL_FROM_EMAIL,
          },
          to: [{ email: user.email, name: user.name }],
          subject: 'Reset your CodeRoom AI password',
          htmlContent: `
            <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto">
              <h2>Password reset request</h2>
              <p>Hello ${safeName},</p>
              <p>We received a request to reset your CodeRoom AI password.</p>
              <p>
                <a href="${resetUrl.toString()}"
                   style="display:inline-block;padding:12px 20px;background:#2563eb;color:white;text-decoration:none;border-radius:6px">
                  Reset Password
                </a>
              </p>
              <p>This link expires in 30 minutes and can only be used once.</p>
              <p>If you did not request this, you can ignore this email.</p>
            </div>
          `,
          textContent: `Hello ${user.name}, reset your CodeRoom AI password using this link: ${resetUrl.toString()}. It expires in 30 minutes.`,
        }),
      });

      if (!emailResponse.ok) {
        const details = await emailResponse.text();
        console.error('Brevo email error:', details);

        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save();
      }
    } catch (error) {
      console.error('Password reset email error:', error.message);

      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();
    }

    res.json({ message: genericMessage });
  })
);

// RESET PASSWORD
router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  wrap(async (req, res) => {
    const hashedToken = crypto
      .createHash('sha256')
      .update(req.body.token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        error: 'This password reset link is invalid or has expired.',
      });
    }

    const passwordHash = await bcrypt.hash(req.body.password, 12);

    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: new Date() },
      },
      {
        $set: {
          passwordHash,
          resetPasswordToken: null,
          resetPasswordExpires: null,
        },
        $inc: {
          tokenVersion: 1,
        },
      },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(400).json({
        error: 'This password reset link is invalid or has expired.',
      });
    }

    res.json({ message: 'Password reset successful. You can now log in.' });
  })
);

// LOGOUT
router.post('/logout', requireAuth, (req, res) => res.json({ ok: true }));

// CURRENT USER
router.get('/me', requireAuth, (req, res) => res.json({ user: req.user.toPublic() }));

module.exports = router;
