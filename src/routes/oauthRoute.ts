import { Hono } from "hono";
import { applyCookie } from "@/utils/common";
import { oauthService } from "@/services/oauthService";
import { refreshTokenService } from "@/services/refreshTokenService";
import { AuthError } from "@/utils/errors";

const oauthRouter = new Hono();

// Google OAuth2 callback endpoint
oauthRouter.get("/oauth2/callback/google", async (c) => {
  const code = c.req.query("code");
  const error = c.req.query("error");

  if (error) {
    return c.json({ success: false, error: `OAuth2 error: ${error}`, timestamp: new Date() }, 400);
  }

  if (!code) {
    throw new AuthError("No authorization code provided");
  }

  const email = c.req.query("email");
  const name = c.req.query("name");
  const picture = c.req.query("picture");

  if (!email) {
    throw new AuthError("No user info provided");
  }

  const userInfo = {
    email,
    username: email.split("@")[0] ?? "",
    name: name ?? email,
    avatarUrl: picture ?? undefined,
  };

  const authResponse = await oauthService.oAuth2Login(userInfo, "google");

  // Set refresh token cookie
  if (authResponse.refreshToken) {
    const cookie = refreshTokenService.createRefreshTokenCookie(authResponse.refreshToken);
    applyCookie(c, cookie);
  }

  // Redirect to frontend with access token
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const redirectUrl = `${clientUrl}/oauth2redirect?accessToken=${encodeURIComponent(authResponse.accessToken || "")}`;
  return c.redirect(redirectUrl);
});

export default oauthRouter;
