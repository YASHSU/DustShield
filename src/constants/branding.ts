/** Official DustShield logo asset — 269×306 px (width × height). */
export const LOGO = {
  src: '/dustshield-logo.png',
  width: 269,
  height: 306,
  aspectRatio: 269 / 306,
} as const;

/** Header display: fit within nav bar while preserving aspect ratio. */
export const LOGO_HEADER_HEIGHT = 44;

export const LOGO_HEADER_WIDTH = Math.round(LOGO_HEADER_HEIGHT * LOGO.aspectRatio);

/** Footer display size. */
export const LOGO_FOOTER_HEIGHT = 36;

export const LOGO_FOOTER_WIDTH = Math.round(LOGO_FOOTER_HEIGHT * LOGO.aspectRatio);
