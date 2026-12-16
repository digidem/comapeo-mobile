import * as v from 'valibot';
import {parseInviteURL} from '@comapeo/core/invite-urls.js';
import {getErrorCode, InvalidInviteURLVersion} from '@comapeo/core/errors.js';
import {
  BLOCKED_ROLE_ID,
  COORDINATOR_ROLE_ID,
  MEMBER_ROLE_ID,
} from '../sharedTypes';

const HEX_KEY_LENGTH = 64;

const InviteLinkSchema = v.object({
  inviteIdString: v.pipe(v.string(), v.length(HEX_KEY_LENGTH)),
  swarmPublicKey: v.pipe(v.string(), v.length(HEX_KEY_LENGTH)),
  invitorName: v.pipe(v.string(), v.nonEmpty()),
  projectName: v.pipe(v.string(), v.nonEmpty()),
  // core's `parseInt(e) * 1000` only rejects a falsy result, so a negative
  // expiry gets through it.
  expiresAt: v.pipe(v.number(), v.integer(), v.minValue(0)),
  roleId: v.picklist([COORDINATOR_ROLE_ID, MEMBER_ROLE_ID, BLOCKED_ROLE_ID]),
});

export type InviteLinkParams = v.InferOutput<typeof InviteLinkSchema>;

export type ReceivedInviteLink = InviteLinkParams & {url: string};

export function parseInviteLink(url: string): InviteLinkParams | null {
  let params: unknown;
  try {
    params = parseInviteURL(url);
  } catch {
    return null;
  }

  const result = v.safeParse(InviteLinkSchema, params);
  return result.success ? result.output : null;
}

// Not a security check: anyone holding the link can edit the expiry in the
// URL hash. core rejects the invite id itself, and that is what stops them.
export function isInviteLinkExpired(
  {expiresAt}: InviteLinkParams,
  now = Date.now(),
): boolean {
  return expiresAt <= now;
}

// A newer app can make links this version cannot read, and those are worth
// telling apart from a malformed link so we can ask the person to update.
export function isUnsupportedVersionLink(url: string): boolean {
  try {
    parseInviteURL(url);
    return false;
  } catch (error) {
    return getErrorCode(error) === InvalidInviteURLVersion.code;
  }
}
