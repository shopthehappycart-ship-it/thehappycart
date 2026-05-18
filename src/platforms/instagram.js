const axios = require('axios');

const BASE = 'https://graph.facebook.com/v19.0';

async function post({ text, mediaUrls = [], videoUrl }) {
  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!accountId || !token) {
    throw new Error('Instagram credentials not configured');
  }

  let containerId;

  if (videoUrl) {
    // Reel / video post
    const containerRes = await axios.post(`${BASE}/${accountId}/media`, {
      media_type: 'REELS',
      video_url: videoUrl,
      caption: text,
      access_token: token,
    });
    containerId = containerRes.data.id;
    await waitForContainer(accountId, containerId, token);
  } else if (mediaUrls.length > 1) {
    // Carousel post
    const childIds = await Promise.all(
      mediaUrls.map(async (url) => {
        const res = await axios.post(`${BASE}/${accountId}/media`, {
          image_url: url,
          is_carousel_item: true,
          access_token: token,
        });
        return res.data.id;
      })
    );
    const carouselRes = await axios.post(`${BASE}/${accountId}/media`, {
      media_type: 'CAROUSEL',
      children: childIds.join(','),
      caption: text,
      access_token: token,
    });
    containerId = carouselRes.data.id;
  } else if (mediaUrls.length === 1) {
    // Single image
    const containerRes = await axios.post(`${BASE}/${accountId}/media`, {
      image_url: mediaUrls[0],
      caption: text,
      access_token: token,
    });
    containerId = containerRes.data.id;
  } else {
    throw new Error('Instagram requires at least one image or video URL');
  }

  // Publish the container
  const publishRes = await axios.post(`${BASE}/${accountId}/media_publish`, {
    creation_id: containerId,
    access_token: token,
  });

  return {
    platform: 'instagram',
    id: publishRes.data.id,
    url: `https://www.instagram.com/p/${publishRes.data.id}/`,
  };
}

async function waitForContainer(accountId, containerId, token, retries = 10, delay = 5000) {
  for (let i = 0; i < retries; i++) {
    const res = await axios.get(`${BASE}/${containerId}`, {
      params: { fields: 'status_code', access_token: token },
    });
    if (res.data.status_code === 'FINISHED') return;
    if (res.data.status_code === 'ERROR') throw new Error('Instagram media processing failed');
    await new Promise((r) => setTimeout(r, delay));
  }
  throw new Error('Instagram media processing timed out');
}

module.exports = { post };
