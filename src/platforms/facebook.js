const axios = require('axios');

const BASE = 'https://graph.facebook.com/v19.0';

async function post({ text, mediaUrls = [], link }) {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;

  let endpoint;
  let payload = { access_token: token };

  if (mediaUrls.length > 0) {
    // Upload photos and collect their IDs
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

    endpoint = `${BASE}/${pageId}/feed`;
    payload.message = text;
    payload.attached_media = JSON.stringify(attachedMedia);
  } else {
    endpoint = `${BASE}/${pageId}/feed`;
    payload.message = text;
    if (link) payload.link = link;
  }

  const res = await axios.post(endpoint, payload);
  return {
    platform: 'facebook',
    id: res.data.id,
    url: `https://facebook.com/${res.data.id}`,
  };
}

module.exports = { post };
