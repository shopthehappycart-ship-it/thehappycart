const express = require('express');
const router = express.Router();

const platforms = {
  twitter: require('../platforms/twitter'),
  facebook: require('../platforms/facebook'),
  instagram: require('../platforms/instagram'),
  tiktok: require('../platforms/tiktok'),
  youtube: require('../platforms/youtube'),
  threads: require('../platforms/threads'),
  bluesky: require('../platforms/bluesky'),
  pinterest: require('../platforms/pinterest'),
  linkedin: require('../platforms/linkedin'),
};

const SUPPORTED = Object.keys(platforms);

/**
 * POST /api/social/post
 * Post to one or more platforms at once.
 *
 * Body:
 *   platforms  string[]  – list of platforms to post to (omit = all)
 *   text       string    – post caption / text body
 *   mediaUrls  string[]  – public image URLs
 *   videoUrl   string    – public video URL
 *   link       string    – article/link URL (Facebook, LinkedIn, Pinterest)
 *   title      string    – title (YouTube, LinkedIn, Pinterest)
 *   tags       string[]  – YouTube tags
 *   privacyStatus string – YouTube: 'public' | 'unlisted' | 'private'
 *   privacyLevel  string – TikTok: 'PUBLIC_TO_EVERYONE' | 'SELF_ONLY' | ...
 */
router.post('/post', async (req, res) => {
  const {
    platforms: requested,
    text,
    mediaUrls,
    videoUrl,
    link,
    title,
    tags,
    privacyStatus,
    privacyLevel,
  } = req.body;

  if (!text && !videoUrl && (!mediaUrls || mediaUrls.length === 0)) {
    return res.status(400).json({ error: 'Provide at least text, videoUrl, or mediaUrls' });
  }

  const targets = Array.isArray(requested) ? requested : SUPPORTED;
  const unknown = targets.filter((p) => !SUPPORTED.includes(p));
  if (unknown.length > 0) {
    return res.status(400).json({ error: `Unknown platforms: ${unknown.join(', ')}` });
  }

  const payload = { text, mediaUrls, videoUrl, link, title, tags, privacyStatus, privacyLevel };

  const results = await Promise.allSettled(
    targets.map((name) => platforms[name].post(payload).then((r) => ({ ...r, platform: name })))
  );

  const response = results.map((r, i) => {
    if (r.status === 'fulfilled') {
      return { platform: targets[i], success: true, ...r.value };
    }
    return {
      platform: targets[i],
      success: false,
      error: r.reason?.response?.data || r.reason?.message || 'Unknown error',
    };
  });

  const allFailed = response.every((r) => !r.success);
  res.status(allFailed ? 500 : 200).json({ results: response });
});

/**
 * POST /api/social/post/:platform
 * Post to a single platform.
 */
router.post('/post/:platform', async (req, res) => {
  const { platform } = req.params;

  if (!SUPPORTED.includes(platform)) {
    return res.status(404).json({ error: `Platform '${platform}' not supported` });
  }

  const { text, mediaUrls, videoUrl, link, title, tags, privacyStatus, privacyLevel } = req.body;

  if (!text && !videoUrl && (!mediaUrls || mediaUrls.length === 0)) {
    return res.status(400).json({ error: 'Provide at least text, videoUrl, or mediaUrls' });
  }

  try {
    const result = await platforms[platform].post({
      text,
      mediaUrls,
      videoUrl,
      link,
      title,
      tags,
      privacyStatus,
      privacyLevel,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({
      success: false,
      platform,
      error: err.response?.data || err.message,
    });
  }
});

/**
 * GET /api/social/platforms
 * List all supported platforms.
 */
router.get('/platforms', (req, res) => {
  res.json({ platforms: SUPPORTED });
});

module.exports = router;
