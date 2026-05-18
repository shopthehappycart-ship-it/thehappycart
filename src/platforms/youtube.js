const { google } = require('googleapis');
const axios = require('axios');

async function post({ text, videoUrl, title, tags = [], privacyStatus = 'public' }, credentials) {
  if (!videoUrl) throw new Error('YouTube requires a videoUrl');

  const { clientId, clientSecret, refreshToken } = credentials;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('YouTube credentials not configured');
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  const youtube = google.youtube({ version: 'v3', auth: oauth2Client });
  const videoRes = await axios.get(videoUrl, { responseType: 'stream' });

  const res = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title: title || text.slice(0, 100),
        description: text,
        tags,
        categoryId: '22',
      },
      status: { privacyStatus },
    },
    media: { body: videoRes.data },
  });

  const videoId = res.data.id;
  return {
    id: videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

module.exports = { post };
