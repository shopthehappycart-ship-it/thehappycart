const axios = require('axios');

const BASE = 'https://open.tiktokapis.com/v2';

function getHeaders() {
  return {
    Authorization: `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}`,
    'Content-Type': 'application/json; charset=UTF-8',
  };
}

async function post({ text, videoUrl, mediaUrls = [], privacyLevel = 'PUBLIC_TO_EVERYONE' }) {
  if (!process.env.TIKTOK_ACCESS_TOKEN) {
    throw new Error('TikTok credentials not configured');
  }

  if (videoUrl) {
    return postVideo({ text, videoUrl, privacyLevel });
  }

  if (mediaUrls.length > 0) {
    return postPhotos({ text, mediaUrls, privacyLevel });
  }

  throw new Error('TikTok requires a videoUrl or at least one image in mediaUrls');
}

async function postVideo({ text, videoUrl, privacyLevel }) {
  // Step 1: Initialize upload
  const initRes = await axios.post(
    `${BASE}/post/publish/video/init/`,
    {
      post_info: {
        title: text,
        privacy_level: privacyLevel,
        disable_duet: false,
        disable_comment: false,
        disable_stitch: false,
        video_cover_timestamp_ms: 1000,
      },
      source_info: {
        source: 'PULL_FROM_URL',
        video_url: videoUrl,
      },
    },
    { headers: getHeaders() }
  );

  const publishId = initRes.data.data.publish_id;

  // Poll for status
  return await pollPublishStatus(publishId, 'tiktok');
}

async function postPhotos({ text, mediaUrls, privacyLevel }) {
  const initRes = await axios.post(
    `${BASE}/post/publish/content/init/`,
    {
      post_info: {
        title: text,
        privacy_level: privacyLevel,
        disable_comment: false,
        auto_add_music: true,
      },
      source_info: {
        source: 'PULL_FROM_URL',
        photo_cover_index: 1,
        photo_images: mediaUrls,
      },
      post_mode: 'DIRECT_POST',
      media_type: 'PHOTO',
    },
    { headers: getHeaders() }
  );

  const publishId = initRes.data.data.publish_id;
  return await pollPublishStatus(publishId, 'tiktok');
}

async function pollPublishStatus(publishId, platform, retries = 15, delay = 4000) {
  for (let i = 0; i < retries; i++) {
    const res = await axios.post(
      `https://open.tiktokapis.com/v2/post/publish/status/fetch/`,
      { publish_id: publishId },
      { headers: getHeaders() }
    );

    const status = res.data.data?.status;

    if (status === 'PUBLISH_COMPLETE') {
      const postId = res.data.data?.publicaly_available_post_id?.[0] || publishId;
      return {
        platform,
        id: postId,
        url: `https://www.tiktok.com/@me/video/${postId}`,
      };
    }

    if (status === 'FAILED') {
      throw new Error(`TikTok publish failed: ${res.data.data?.fail_reason}`);
    }

    await new Promise((r) => setTimeout(r, delay));
  }

  throw new Error('TikTok publish timed out');
}

module.exports = { post };
