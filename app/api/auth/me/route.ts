import { NextResponse } from "next/server";
import { resolveUserAvatar } from "@/lib/users/avatarPhoto";
import { profileToPublicUserProfile } from "@/services/userService";
import { getRealProfile } from "@/services/authService";
import { resolveViewAsContext } from "@/lib/auth/adminViewAs";

export const dynamic = "force-dynamic";

export async function GET() {
  const realProfile = await getRealProfile();

  if (!realProfile) {
    return NextResponse.json(
      { profile: null, realProfile: null, viewAs: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const viewAsContext = await resolveViewAsContext(realProfile);
  const profile = viewAsContext?.target ?? realProfile;

  let viewAs = null;

  if (viewAsContext) {
    const avatar = await resolveUserAvatar(profileToPublicUserProfile(viewAsContext.target));

    viewAs = {
      target: viewAsContext.target,
      avatar: avatar.image
    };
  }

  return NextResponse.json(
    {
      profile,
      realProfile: viewAsContext ? realProfile : null,
      viewAs
    },
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
