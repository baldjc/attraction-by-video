interface AbvIds {
  vid?: string;
  sid?: string;
  fbp?: string;
  fbc?: string;
  attribution?: Record<string, unknown>;
}

interface AbvTracker {
  ids?: () => AbvIds;
  eventId?: () => string;
  identify?: (contact: { email: string; phone: string; name: string; eventId: string }) => void;
  variantText?: (slot: string) => string | null | undefined | Promise<string | null | undefined>;
}

declare global {
  interface Window {
    abv?: AbvTracker;
  }
}

export function getTrackingPayload() {
  const params = new URLSearchParams(window.location.search);
  let ids: AbvIds = {};
  let eventId = '';

  // Third-party tracking can be blocked or still loading when a form is submitted.
  try {
    ids = window.abv?.ids?.() || {};
    eventId = window.abv?.eventId?.() || '';
  } catch {
    // The form must still submit if tracking is unavailable.
  }

  const value = (input: unknown) => typeof input === 'string' ? input : '';
  const fromUrl = (key: string) => params.get(key) || value(ids.attribution?.[key]);

  return {
    abv_vid: value(ids.vid),
    abv_sid: value(ids.sid),
    abv_event_id: eventId || crypto.randomUUID(),
    utm_source: fromUrl('utm_source'),
    utm_medium: fromUrl('utm_medium'),
    utm_campaign: fromUrl('utm_campaign'),
    utm_term: fromUrl('utm_term'),
    utm_content: fromUrl('utm_content'),
    campaign_id: fromUrl('campaign_id'),
    adset_id: fromUrl('adset_id'),
    ad_id: fromUrl('ad_id'),
    fbclid: fromUrl('fbclid'),
    fbp: value(ids.fbp),
    fbc: value(ids.fbc),
    landing_page: window.location.pathname || '',
  };
}

export function identifyLead(contact: { email: string; phone: string; name: string; eventId: string }) {
  try {
    window.abv?.identify?.(contact);
  } catch {
    // External tracking should never prevent the GHL request.
  }
}

export const waitForConversion = () => new Promise<void>(resolve => setTimeout(resolve, 300));