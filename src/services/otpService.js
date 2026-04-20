import emailjs from '@emailjs/browser';
import { supabase } from './supabaseClient';

export const otpService = {
  /**
   * Generates a 6-digit OTP, stores it in Supabase 'verifications' table,
   * and sends it to the user via EmailJS.
   */
  async sendVerificationCode(email) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    try {
      // 1. Store the code in your Supabase 'verifications' table
      // Ensure you have run the SQL to create this table!
      const { error: dbError } = await supabase
        .from('verifications')
        .upsert([{ email, code, created_at: new Date() }], { onConflict: 'email' });

      if (dbError) throw new Error('Database error storing OTP: ' + dbError.message);

      // 2. Send the email via EmailJS (MATCHING YOUR TEMPLATE)
      const templateParams = {
        to_email: email, // This is your recipient variable
        passcode: code,  // YOUR {{passcode}} variable
        time: new Date(Date.now() + 15 * 60000).toLocaleTimeString(), // YOUR {{time}} variable (15 mins from now)
        message: `Welcome! Your AI Interview Prep code is: ${code}`
      };

      const response = await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        templateParams,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      if (response.status !== 200) {
        throw new Error('EmailJS failed to send email');
      }

      console.log('OTP sent successfully via EmailJS!');
      return true;
    } catch (error) {
      console.error('sendVerificationCode Error:', error);
      throw error;
    }
  },

  /**
   * Verifies the code entered by the user against the database.
   */
  async verifyCode(email, enteredCode) {
    try {
      const { data, error } = await supabase
        .from('verifications')
        .select('code')
        .eq('email', email)
        .single();

      if (error || !data) {
        throw new Error('Verification record not found. Please request a new code.');
      }

      if (data.code === enteredCode) {
        // Success! Delete the code so it cannot be reused
        await supabase.from('verifications').delete().eq('email', email);
        return true;
      } else {
        throw new Error('Invalid verification code. Please try again.');
      }
    } catch (error) {
      console.error('verifyCode Error:', error);
      throw error;
    }
  }
};
