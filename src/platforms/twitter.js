const { TwitterApi } = require('twitter-api-v2');

function getClient() {
  const client = new TwitterApi({
    appKey: process.env.TWITTER_API_KEY,
    appSecret: process.env.TWITTER_API_SECRET,
    accessToken: process.env.TWITTER_ACCESS_TOKEN,
    accessSecret: process.env.TWITTER_ACCESS_SECRET,
  });
  return client.readWrite;
}

async function post({ text, mediaUrls = [] }) {
  const client = getClient();
  const payload = { text };

  if (mediaUrls.length > 0) {
    const mediaIds = await Promise.all(
      mediaUrls.slice(0, 4).map((url) => client.v1.uploadMediaFromUrl(url))
    );
    payload.media = { media_ids: mediaIds };
  }

  const result = await client.v2.tweet(payload);
  return {
    platform: 'twitter',
    id: result.data.id,
    url: `https://twitter.com/i/web/status/${result.data.id}`,
  };
}

module.exports = { post };
