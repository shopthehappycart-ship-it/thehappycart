const axios = require('axios');

const BASE = 'https://api.pinterest.com/v5';

function getHeaders() {
  return {
    Authorization: `Bearer ${process.env.PINTEREST_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  };
}

async function post({ text, mediaUrls = [], link, title }) {
  const boardId = process.env.PINTEREST_BOARD_ID;

  if (!boardId) {
    throw new Error('Pinterest credentials not configured');
  }

  const imageUrl = mediaUrls[0];
  if (!imageUrl) {
    throw new Error('Pinterest requires at least one image URL');
  }

  const pinBody = {
    board_id: boardId,
    title: title || text.slice(0, 100),
    description: text,
    media_source: {
      source_type: 'image_url',
      url: imageUrl,
    },
  };

  if (link) {
    pinBody.link = link;
  }

  const res = await axios.post(`${BASE}/pins`, pinBody, { headers: getHeaders() });

  return {
    platform: 'pinterest',
    id: res.data.id,
    url: `https://pinterest.com/pin/${res.data.id}/`,
  };
}

module.exports = { post };
