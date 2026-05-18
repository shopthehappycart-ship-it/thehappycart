const axios = require('axios');

const BASE = 'https://api.linkedin.com/v2';

async function post({ text, mediaUrls = [], link, title }, credentials) {
  const { accessToken, personUrn } = credentials;

  if (!accessToken || !personUrn) throw new Error('LinkedIn credentials not configured');

  const headers = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
    'X-Restli-Protocol-Version': '2.0.0',
  };

  let media = [];

  if (mediaUrls.length > 0) {
    const assets = await Promise.all(
      mediaUrls.map((url) => registerAndUploadImage(personUrn, url, headers))
    );
    media = assets.map((asset) => ({
      status: 'READY',
      media: asset,
      title: { text: title || '' },
    }));
  } else if (link) {
    media = [
      {
        status: 'READY',
        originalUrl: link,
        title: { text: title || '' },
        description: { text: text },
      },
    ];
  }

  const shareBody = {
    author: personUrn,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: { text },
        shareMediaCategory: mediaUrls.length > 0 ? 'IMAGE' : link ? 'ARTICLE' : 'NONE',
        ...(media.length > 0 ? { media } : {}),
      },
    },
    visibility: {
      'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
    },
  };

  const res = await axios.post(`${BASE}/ugcPosts`, shareBody, { headers });
  const postId = res.data.id;

  return {
    id: postId,
    url: `https://www.linkedin.com/feed/update/${postId}/`,
  };
}

async function registerAndUploadImage(personUrn, imageUrl, headers) {
  const registerRes = await axios.post(
    `${BASE}/assets?action=registerUpload`,
    {
      registerUploadRequest: {
        recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
        owner: personUrn,
        serviceRelationships: [
          { relationshipType: 'OWNER', identifier: 'urn:li:userGeneratedContent' },
        ],
      },
    },
    { headers }
  );

  const uploadUrl =
    registerRes.data.value.uploadMechanism[
      'com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'
    ].uploadUrl;
  const asset = registerRes.data.value.asset;

  const imageRes = await axios.get(imageUrl, { responseType: 'arraybuffer' });
  await axios.put(uploadUrl, imageRes.data, { headers: { 'Content-Type': 'image/jpeg' } });

  return asset;
}

module.exports = { post };
