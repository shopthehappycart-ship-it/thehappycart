const { google } = require('googleapis');
const axios = require('axios');

function getClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.YOUTUBE_CLIENT_ID,
    process.env.YOUTUBE_CLIENT_SECRET
  );
  oauth2Client.setCredentials({ refresh_token: process.env.YOUTUBE_REFRESH_TOKEN });
  return oauth2Client;
}

async function post({ text, videoUrl, title, tags = [], privacyStatus = 'public' }) {
  if (!videoUrl) {
    throw new Error('YouTube requires a videoUrl');
  }

  const auth = getClient();
  const youtube = google.youtube({ version: 'v3', auth });

  // Download the video to a buffer for streaming upload
  const videoRes = await axios.get(videoUrl, { responseType: 'stream' });

  const res = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title: title || text.slice(0, 100),
        description: text,
        tags,
        categoryId: '22', // People & Blogs
      },
      status: {
        privacyStatus,
      },
    },
    media: {
      body: videoRes.data,
    },
  });

  const videoId = res.data.id;
  return {
    platform: 'youtube',
    id: videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

module.exports = { post };
