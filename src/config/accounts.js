// Central registry of all social media accounts.
// Each entry maps to a platform adapter + its credentials from env vars.
// Add or remove entries here as accounts change.

module.exports = [
  // ─── shopthehappycart brand accounts ──────────────────────────────────────
  {
    id: 'shopthehappycart_facebook',
    platform: 'facebook',
    label: 'Facebook › shopthehappycart',
    credentials: {
      pageId: process.env.SHOPTHEHAPPYCART_FACEBOOK_PAGE_ID,
      pageAccessToken: process.env.SHOPTHEHAPPYCART_FACEBOOK_PAGE_ACCESS_TOKEN,
    },
  },
  {
    id: 'shopthehappycart_instagram',
    platform: 'instagram',
    label: 'Instagram › shopthehappycart',
    credentials: {
      businessAccountId: process.env.SHOPTHEHAPPYCART_INSTAGRAM_BUSINESS_ACCOUNT_ID,
      accessToken: process.env.SHOPTHEHAPPYCART_INSTAGRAM_ACCESS_TOKEN,
    },
  },
  {
    id: 'shopthehappycart_tiktok',
    platform: 'tiktok',
    label: 'TikTok › @shopthehappycart',
    credentials: {
      accessToken: process.env.SHOPTHEHAPPYCART_TIKTOK_ACCESS_TOKEN,
    },
  },
  {
    id: 'shopthehappycart_pinterest',
    platform: 'pinterest',
    label: 'Pinterest › shopthehappycart',
    credentials: {
      accessToken: process.env.SHOPTHEHAPPYCART_PINTEREST_ACCESS_TOKEN,
      boardId: process.env.SHOPTHEHAPPYCART_PINTEREST_BOARD_ID,
    },
  },
  {
    id: 'shopthehappycart_youtube',
    platform: 'youtube',
    label: 'YouTube › @shopthehappycart',
    credentials: {
      clientId: process.env.SHOPTHEHAPPYCART_YOUTUBE_CLIENT_ID,
      clientSecret: process.env.SHOPTHEHAPPYCART_YOUTUBE_CLIENT_SECRET,
      refreshToken: process.env.SHOPTHEHAPPYCART_YOUTUBE_REFRESH_TOKEN,
    },
  },
  {
    id: 'shopthehappycart_threads',
    platform: 'threads',
    label: 'Threads › shopthehappycart',
    credentials: {
      userId: process.env.SHOPTHEHAPPYCART_THREADS_USER_ID,
      accessToken: process.env.SHOPTHEHAPPYCART_THREADS_ACCESS_TOKEN,
    },
  },
  {
    id: 'shopthehappycart_bluesky',
    platform: 'bluesky',
    label: 'Bluesky › shopthehappycart.bsky.social',
    credentials: {
      identifier: process.env.SHOPTHEHAPPYCART_BLUESKY_IDENTIFIER || 'shopthehappycart.bsky.social',
      password: process.env.SHOPTHEHAPPYCART_BLUESKY_PASSWORD,
    },
  },

  // ─── karjcool / jane personal accounts ────────────────────────────────────
  {
    id: 'karjcool_twitter',
    platform: 'twitter',
    label: 'X (Twitter) › @karjcool',
    credentials: {
      apiKey: process.env.KARJCOOL_TWITTER_API_KEY,
      apiSecret: process.env.KARJCOOL_TWITTER_API_SECRET,
      accessToken: process.env.KARJCOOL_TWITTER_ACCESS_TOKEN,
      accessSecret: process.env.KARJCOOL_TWITTER_ACCESS_SECRET,
    },
  },
  {
    id: 'janeva_linkedin',
    platform: 'linkedin',
    label: 'LinkedIn › jane-va',
    credentials: {
      accessToken: process.env.JANEVA_LINKEDIN_ACCESS_TOKEN,
      personUrn: process.env.JANEVA_LINKEDIN_PERSON_URN,
    },
  },

  // ─── jnjavines personal accounts ──────────────────────────────────────────
  {
    id: 'jnjavines_facebook',
    platform: 'facebook',
    label: 'Facebook › jnjavines',
    credentials: {
      pageId: process.env.JNJAVINES_FACEBOOK_PAGE_ID,
      pageAccessToken: process.env.JNJAVINES_FACEBOOK_PAGE_ACCESS_TOKEN,
    },
  },
  {
    id: 'jnjavines_instagram',
    platform: 'instagram',
    label: 'Instagram › jnjavines',
    credentials: {
      businessAccountId: process.env.JNJAVINES_INSTAGRAM_BUSINESS_ACCOUNT_ID,
      accessToken: process.env.JNJAVINES_INSTAGRAM_ACCESS_TOKEN,
    },
  },
  {
    id: 'jnjavines_tiktok',
    platform: 'tiktok',
    label: 'TikTok › @jnjavines',
    credentials: {
      accessToken: process.env.JNJAVINES_TIKTOK_ACCESS_TOKEN,
    },
  },
  {
    id: 'jnjavines_youtube',
    platform: 'youtube',
    label: 'YouTube › @jnjavines',
    credentials: {
      clientId: process.env.JNJAVINES_YOUTUBE_CLIENT_ID,
      clientSecret: process.env.JNJAVINES_YOUTUBE_CLIENT_SECRET,
      refreshToken: process.env.JNJAVINES_YOUTUBE_REFRESH_TOKEN,
    },
  },
  {
    id: 'jnjavines_threads',
    platform: 'threads',
    label: 'Threads › jnjavines',
    credentials: {
      userId: process.env.JNJAVINES_THREADS_USER_ID,
      accessToken: process.env.JNJAVINES_THREADS_ACCESS_TOKEN,
    },
  },
];
