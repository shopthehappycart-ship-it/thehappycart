const axios = require('axios');

const BASE = 'https://api.pinterest.com/v5';

async function post({ text, mediaUrls = [], link, title }, credentials) {
  const { accessToken, boardId } = credentials;

  if (!accessToken || !boardId) throw new Error('Pinterest credentials not configured');

  const imageUrl = mediaUrls[0];
  if (!imageUrl) throw new Error('Pinterest requires at least one image URL');

  const pinBody = {
    board_id: boardId,
    title: title || text.slice(0, 100),
    description: text,
    media_source: { source_type: 'image_url', url: imageUrl },
  };

  if (link) pinBody.link = link;

  const res = await axios.post(`${BASE}/pins`, pinBody, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  return {
    id: res.data.id,
    url: `https://pinterest.com/pin/${res.data.id}/`,
  };
}

module.exports = { post };
