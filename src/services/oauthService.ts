import { db } from "@/db/db";
import { jwtService } from "./jwtService";
import { refreshTokenService } from "./refreshTokenService";
import { users } from "@/db/entities";
import type { UserEntity } from "@/db/entities/users";
import { AuthSource, Role } from "@/utils/enums";
import type { AuthResponse } from "@/utils/types";
import { DbQueryError, AuthError } from "@/utils/errors";

export interface OAuth2UserInfo {
  email: string;
  username: string;
  name: string;
  avatarUrl?: string;
}

export const oauthService = {
  /**
   * Handle OAuth2 login - find existing user or create new one
   */
  oAuth2Login: async (userInfo: OAuth2UserInfo, provider: string): Promise<AuthResponse> => {
    const existingUser = await db.query.users.findFirst({
      where: (user, { eq }) => eq(user.email, userInfo.email),
    });

    let authResponse: AuthResponse;

    if (existingUser) {
      // Check if provider matches auth source
      const expectedSource = provider.toUpperCase();
      if (
        existingUser.authSource !== expectedSource &&
        existingUser.authSource !== AuthSource.EMAIL
      ) {
        throw new AuthError(
          `This email is registered in Memoize with a different AuthSource (${existingUser.authSource})`,
        );
      }
      authResponse = await oauthService.createAuthResponse(existingUser);
    } else {
      // Create new user
      const username = userInfo.username || (userInfo.email.split("@")[0] ?? "");
      const [newUser] = await db
        .insert(users)
        .values({
          username,
          email: userInfo.email,
          name: userInfo.name,
          avatarUrl: userInfo.avatarUrl,
          password: "",
          role: Role.USER,
          authSource: provider.toUpperCase() as AuthSource,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      if (!newUser) {
        throw new DbQueryError("Failed to create OAuth2 user");
      }

      authResponse = await oauthService.createAuthResponse(newUser);
    }

    return authResponse;
  },

  /**
   * Generate access + refresh token for a user
   */
  createAuthResponse: async (user: UserEntity): Promise<AuthResponse> => {
    const accessToken = await jwtService.generateUserAccessToken(user.id, user.role as Role);
    const refreshToken = await refreshTokenService.generateRefreshToken(user.id);
    return { accessToken, refreshToken };
  },
};
