import { db } from "@/db/db";
import { users, verificationTokens } from "@/db/entities";
import { eq } from "drizzle-orm";
import { AuthError, DbQueryError, NotFoundError, IllegalStateError } from "@/utils/errors";
import { generateRandomString, hashString } from "@/utils/common";
import { mailService } from "./mailService";

export const passwordResetService = {
  /**
   * Send a password reset verification code to the given email.
   */
  sendResetCode: async (email: string): Promise<void> => {
    const existingUser = await db.query.users.findFirst({
      where: (user, { eq }) => eq(user.email, email),
    });

    if (!existingUser) {
      throw new NotFoundError("Email not found, no account associated with the provided email");
    }

    const tokenExists = !!(await db.query.verificationTokens.findFirst({
      where: (token, { eq, and, gt }) =>
        and(eq(token.email, email), gt(token.expiresAt, new Date())),
    }));

    if (tokenExists) {
      throw new IllegalStateError(
        "A valid verification token already exists for this email, try after 10 minutes",
      );
    }

    const verificationCode = generateRandomString(6);

    const [newVerificationToken] = await db
      .insert(verificationTokens)
      .values({
        email,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        token: verificationCode,
      })
      .returning();

    if (!newVerificationToken) {
      throw new DbQueryError("Failed to create verification token");
    }

    await mailService.sendPasswordResetEmail(email, verificationCode);
  },

  /**
   * Verify the password reset code for the given email.
   */
  verifyResetCode: async (email: string, code: string): Promise<boolean> => {
    const existingToken = await db.query.verificationTokens.findFirst({
      where: (t, { eq, and }) => and(eq(t.email, email), eq(t.token, code)),
    });

    if (!existingToken) {
      return false;
    }

    if (existingToken.expiresAt < new Date()) {
      await db.delete(verificationTokens).where(eq(verificationTokens.id, existingToken.id));
      return false;
    }

    await db.delete(verificationTokens).where(eq(verificationTokens.id, existingToken.id));
    return true;
  },

  /**
   * Reset the user's password after verifying the code.
   */
  resetPassword: async (email: string, code: string, newPassword: string): Promise<void> => {
    const isValid = await passwordResetService.verifyResetCode(email, code);
    if (!isValid) {
      throw new AuthError("Invalid or expired verification code");
    }

    const user = await db.query.users.findFirst({
      where: (user, { eq }) => eq(user.email, email),
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const hashedPassword = await hashString(newPassword);

    const [updatedUser] = await db
      .update(users)
      .set({ password: hashedPassword })
      .where(eq(users.email, email))
      .returning();

    if (!updatedUser) {
      throw new DbQueryError("Failed to reset password");
    }
  },
};
