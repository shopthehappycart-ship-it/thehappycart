const express = require('express');
const router = express.Router();
const allAccounts = require('../config/accounts');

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

function buildPayload(body) {
  const { text, mediaUrls, videoUrl, link, title, tags, privacyStatus, privacyLevel } = body;
  return { text, mediaUrls, videoUrl, link, title, tags, privacyStatus, privacyLevel };
}

function missingContent(body) {
  return !body.text && !body.videoUrl && (!body.mediaUrls || body.mediaUrls.length === 0);
}

/**
 * POST /api/social/post
 * Post to one or more named accounts (or all accounts if omitted).
 *
 * Body:
 *   accounts   string[]  – account IDs to target (omit = all configured accounts)
 *   text       string    – post caption / body
 *   mediaUrls  string[]  – public image URLs
 *   videoUrl   string    – public video URL
 *   link       string    – article/link URL
 *   title      string    – title (YouTube, LinkedIn, Pinterest)
 *   tags       string[]  – YouTube tags
 *   privacyStatus string – YouTube privacy
 *   privacyLevel  string – TikTok privacy
 */
router.post('/post', async (req, res) => {
  if (missingContent(req.body)) {
    return res.status(400).json({ error: 'Provide at least text, videoUrl, or mediaUrls' });
  }

  const { accounts: requested } = req.body;
  let targets = allAccounts;

  if (Array.isArray(requested) && requested.length > 0) {
    const knownIds = new Set(allAccounts.map((a) => a.id));
    const unknown = requested.filter((id) => !knownIds.has(id));
    if (unknown.length > 0) {
      return res.status(400).json({ error: `Unknown account IDs: ${unknown.join(', ')}` });
    }
    targets = allAccounts.filter((a) => requested.includes(a.id));
  }

  const payload = buildPayload(req.body);

  const results = await Promise.allSettled(
    targets.map(({ id, platform, label, credentials }) =>
      platforms[platform].post(payload, credentials).then((r) => ({ ...r, account: id, label, platform }))
    )
  );

  const response = results.map((r, i) => {
    const { id, platform, label } = targets[i];
    if (r.status === 'fulfilled') {
      return { account: id, label, platform, success: true, ...r.value };
    }
    return {
      account: id,
      label,
      platform,
      success: false,
      error: r.reason?.response?.data || r.reason?.message || 'Unknown error',
    };
  });

  const allFailed = response.every((r) => !r.success);
  res.status(allFailed ? 500 : 200).json({ results: response });
});

/**
 * POST /api/social/post/:accountId
 * Post to a single named account.
 */
router.post('/post/:accountId', async (req, res) => {
  const account = allAccounts.find((a) => a.id === req.params.accountId);

  if (!account) {
    const ids = allAccounts.map((a) => a.id);
    return res.status(404).json({
      error: `Account '${req.params.accountId}' not found`,
      available: ids,
    });
  }

  if (missingContent(req.body)) {
    return res.status(400).json({ error: 'Provide at least text, videoUrl, or mediaUrls' });
  }

  try {
    const result = await platforms[account.platform].post(buildPayload(req.body), account.credentials);
    res.json({ success: true, account: account.id, label: account.label, platform: account.platform, ...result });
  } catch (err) {
    res.status(500).json({
      success: false,
      account: account.id,
      label: account.label,
      platform: account.platform,
      error: err.response?.data || err.message,
    });
  }
});

/**
 * GET /api/social/accounts
 * List all configured accounts.
 */
router.get('/accounts', (req, res) => {
  res.json({
    accounts: allAccounts.map(({ id, platform, label }) => ({ id, platform, label })),
  });
});

module.exports = router;
