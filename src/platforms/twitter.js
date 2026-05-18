const { TwitterApi } = require('twitter-api-v2');

async function post({ text, mediaUrls = [] }, credentials) {
  const client = new TwitterApi({
    appKey: credentials.apiKey,
    appSecret: credentials.apiSecret,
    accessToken: credentials.accessToken,
    accessSecret: credentials.accessSecret,
  }).readWrite;

  const payload = { text };

  if (mediaUrls.length > 0) {
    const mediaIds = await Promise.all(
      mediaUrls.slice(0, 4).map((url) => client.v1.uploadMediaFromUrl(url))
    );
    payload.media = { media_ids: mediaIds };
  }

  const result = await client.v2.tweet(payload);
  return {
    id: result.data.id,
    url: `https://twitter.com/i/web/status/${result.data.id}`,
  };
}

module.exports = { post };
