const axios = require('axios');

const BASE = 'https://graph.facebook.com/v19.0';

async function post({ text, mediaUrls = [], link }, credentials) {
  const { pageId, pageAccessToken: token } = credentials;

  if (!pageId || !token) throw new Error('Facebook credentials not configured');

  const payload = { access_token: token };

  if (mediaUrls.length > 0) {
    const attachedMedia = await Promise.all(
      mediaUrls.map(async (url) => {
        const res = await axios.post(`${BASE}/${pageId}/photos`, {
          url,
          published: false,
          access_token: token,
        });
        return { media_fbid: res.data.id };
      })
    );
    payload.message = text;
    payload.attached_media = JSON.stringify(attachedMedia);
  } else {
    payload.message = text;
    if (link) payload.link = link;
  }

  const res = await axios.post(`${BASE}/${pageId}/feed`, payload);
  return {
    id: res.data.id,
    url: `https://facebook.com/${res.data.id}`,
  };
}

module.exports = { post };
