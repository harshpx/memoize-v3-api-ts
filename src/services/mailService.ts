import { EmailServiceError, MissingEnvVarError } from "@/utils/errors";

if (!process.env.MAIL_API_KEY) {
  throw new MissingEnvVarError("MAIL_API_KEY");
}

const mailApiKey = process.env.MAIL_API_KEY;
const mailFromEmail = "support@memoize.in";
const mailFromName = "Memoize Team";

export const mailService = {
  sendVerificationEmail: async (email: string, verificationCode: string): Promise<void> => {
    const emailBody = {
      from: {
        email: mailFromEmail,
        name: mailFromName,
      },
      to: [{ email }],
      subject: "Memoize Email Verification",
      text: `Your email verification code is: ${verificationCode}\nThis code will only be active for 10 minutes.\n(You will only be able to generate new code once this expires)`,
    };

    const response = await fetch("https://send.api.mailtrap.io/api/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mailApiKey}`,
      },
      body: JSON.stringify(emailBody),
    });

    if (!response.ok) {
      throw new EmailServiceError(`Failed to send verification email: ${response.statusText}`);
    }
  },

  sendPasswordResetEmail: async (email: string, verificationCode: string): Promise<void> => {
    const emailBody = {
      from: {
        email: mailFromEmail,
        name: mailFromName,
      },
      to: [{ email }],
      subject: "Memoize Password Reset Code",
      text: `Your password reset verification code is: ${verificationCode}\nThis code will only be active for 10 minutes.\n(You will only be able to generate new code once this expires)`,
    };

    const response = await fetch("https://send.api.mailtrap.io/api/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mailApiKey}`,
      },
      body: JSON.stringify(emailBody),
    });

    if (!response.ok) {
      throw new EmailServiceError(`Failed to send password reset email: ${response.statusText}`);
    }
  },
};
