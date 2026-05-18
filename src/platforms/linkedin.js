const axios = require('axios');

const BASE = 'https://api.linkedin.com/v2';

function getHeaders() {
  return {
    Authorization: `Bearer ${process.env.LINKEDIN_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
    'X-Restli-Protocol-Version': '2.0.0',
  };
}

async function post({ text, mediaUrls = [], link, title }) {
  const personUrn = process.env.LINKEDIN_PERSON_URN;

  if (!personUrn) {
    throw new Error('LinkedIn credentials not configured');
  }

  let content = {};

  if (mediaUrls.length > 0) {
    // Register and upload each image
    const assets = await Promise.all(
      mediaUrls.map((url) => registerAndUploadImage(personUrn, url))
    );

    if (assets.length === 1) {
      content = {
        media: {
          status: 'READY',
          media: assets[0],
          title: { text: title || '' },
        },
      };
    } else {
      content = {
        multiImage: {
          images: assets.map((asset) => ({
            status: 'READY',
            media: asset,
          })),
        },
      };
    }
  } else if (link) {
    content = {
      article: {
        source: link,
        title: { text: title || '' },
        description: { text: text },
      },
    };
  }

  const shareBody = {
    author: personUrn,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: { text },
        shareMediaCategory: mediaUrls.length > 0 ? 'IMAGE' : link ? 'ARTICLE' : 'NONE',
        ...(Object.keys(content).length > 0 ? { media: [content] } : {}),
      },
    },
    visibility: {
      'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
    },
  };

  const res = await axios.post(`${BASE}/ugcPosts`, shareBody, { headers: getHeaders() });

  const postId = res.data.id;
  return {
    platform: 'linkedin',
    id: postId,
    url: `https://www.linkedin.com/feed/update/${postId}/`,
  };
}

async function registerAndUploadImage(personUrn, imageUrl) {
  const headers = getHeaders();

  // Step 1: Register upload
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

  // Step 2: Upload the image bytes
  const imageRes = await axios.get(imageUrl, { responseType: 'arraybuffer' });
  await axios.put(uploadUrl, imageRes.data, {
    headers: { 'Content-Type': 'image/jpeg' },
  });

  return asset;
}

module.exports = { post };
