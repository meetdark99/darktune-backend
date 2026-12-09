import { resolveSoundCloud } from './adapters/soundcloud.js';

// Add only platform integrations whose terms and API permissions allow downloading.
export async function resolveAuthorizedSource(url) {
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'soundcloud.com' || host === 'm.soundcloud.com') {
    return resolveSoundCloud(url);
  }
  return null;
}
