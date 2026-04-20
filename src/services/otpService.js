import emailjs from '@emailjs/browser';

const OTP_KEY = 'ai_prep_otp';
const OTP_TTL = 15 * 60 * 1000; // 15 minutes

export const otpService = {
  /**
   * Generates a 6-digit OTP, stores it in sessionStorage (no Supabase needed),
   * and sends it to the user via EmailJS.
   */
  async sendVerificationCode(email) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    try {
      // 1. Store OTP in localStorage with expiry (survives page reloads)
      localStorage.setItem(OTP_KEY, JSON.stringify({
        email,
        code,
        expiresAt: Date.now() + OTP_TTL,
      }));

      // 2. Send the email via EmailJS
      const templateParams = {
        to_email: email,
        passcode: code,
        time: new Date(Date.now() + OTP_TTL).toLocaleTimeString(),
        message: `Welcome! Your AI Interview Prep code is: ${code}`,
      };

      const response = await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        templateParams,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      if (response.status !== 200) {
        throw new Error('Failed to send verification email. Please try again.');
      }

      console.log('OTP sent successfully via EmailJS!');
      return true;
    } catch (error) {
      // Clean up on failure
      localStorage.removeItem(OTP_KEY);
      console.error('sendVerificationCode Error:', error);
      throw error;
    }
  },

  /**
   * Verifies the code entered by the user against sessionStorage.
   */
  async verifyCode(email, enteredCode) {
    try {
      const raw = localStorage.getItem(OTP_KEY);
      if (!raw) {
        throw new Error('No verification code found. Please request a new one.');
      }

      const { email: storedEmail, code, expiresAt } = JSON.parse(raw);

      if (storedEmail !== email) {
        throw new Error('Email mismatch. Please request a new code.');
      }

      if (Date.now() > expiresAt) {
        localStorage.removeItem(OTP_KEY);
        throw new Error('Verification code has expired. Please request a new one.');
      }

      if (code !== enteredCode.trim()) {
        throw new Error('Invalid verification code. Please try again.');
      }

      // Success — remove code so it cannot be reused
      localStorage.removeItem(OTP_KEY);
      return true;
    } catch (error) {
      console.error('verifyCode Error:', error);
      throw error;
    }
  },
};
