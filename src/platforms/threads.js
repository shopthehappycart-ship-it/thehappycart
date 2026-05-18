const axios = require('axios');

const BASE = 'https://graph.threads.net/v1.0';

async function post({ text, mediaUrls = [], videoUrl }) {
  const userId = process.env.THREADS_USER_ID;
  const token = process.env.THREADS_ACCESS_TOKEN;

  if (!userId || !token) {
    throw new Error('Threads credentials not configured');
  }

  let containerId;

  if (videoUrl) {
    const res = await axios.post(`${BASE}/${userId}/threads`, {
      media_type: 'VIDEO',
      video_url: videoUrl,
      text,
      access_token: token,
    });
    containerId = res.data.id;
    await waitForContainer(containerId, token);
  } else if (mediaUrls.length > 1) {
    const childIds = await Promise.all(
      mediaUrls.map(async (url) => {
        const res = await axios.post(`${BASE}/${userId}/threads`, {
          media_type: 'IMAGE',
          image_url: url,
          is_carousel_item: true,
          access_token: token,
        });
        return res.data.id;
      })
    );
    const carouselRes = await axios.post(`${BASE}/${userId}/threads`, {
      media_type: 'CAROUSEL',
      children: childIds.join(','),
      text,
      access_token: token,
    });
    containerId = carouselRes.data.id;
  } else if (mediaUrls.length === 1) {
    const res = await axios.post(`${BASE}/${userId}/threads`, {
      media_type: 'IMAGE',
      image_url: mediaUrls[0],
      text,
      access_token: token,
    });
    containerId = res.data.id;
  } else {
    const res = await axios.post(`${BASE}/${userId}/threads`, {
      media_type: 'TEXT',
      text,
      access_token: token,
    });
    containerId = res.data.id;
  }

  const publishRes = await axios.post(`${BASE}/${userId}/threads_publish`, {
    creation_id: containerId,
    access_token: token,
  });

  return {
    platform: 'threads',
    id: publishRes.data.id,
    url: `https://www.threads.net/t/${publishRes.data.id}`,
  };
}

async function waitForContainer(containerId, token, retries = 10, delay = 3000) {
  for (let i = 0; i < retries; i++) {
    const res = await axios.get(`https://graph.threads.net/v1.0/${containerId}`, {
      params: { fields: 'status', access_token: token },
    });
    if (res.data.status === 'FINISHED') return;
    if (res.data.status === 'ERROR') throw new Error('Threads media processing failed');
    await new Promise((r) => setTimeout(r, delay));
  }
  throw new Error('Threads media processing timed out');
}

module.exports = { post };
