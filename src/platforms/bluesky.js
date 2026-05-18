const { BskyAgent, RichText } = require('@atproto/api');
const axios = require('axios');

async function post({ text, mediaUrls = [] }) {
  const agent = new BskyAgent({ service: 'https://bsky.social' });

  await agent.login({
    identifier: process.env.BLUESKY_IDENTIFIER,
    password: process.env.BLUESKY_PASSWORD,
  });

  const rt = new RichText({ text });
  await rt.detectFacets(agent);

  const postPayload = {
    $type: 'app.bsky.feed.post',
    text: rt.text,
    facets: rt.facets,
    createdAt: new Date().toISOString(),
  };

  if (mediaUrls.length > 0) {
    const images = await Promise.all(
      mediaUrls.slice(0, 4).map(async (url) => {
        const res = await axios.get(url, { responseType: 'arraybuffer' });
        const contentType = res.headers['content-type'] || 'image/jpeg';
        const blobRes = await agent.uploadBlob(Buffer.from(res.data), { encoding: contentType });
        return {
          image: blobRes.data.blob,
          alt: '',
        };
      })
    );

    postPayload.embed = {
      $type: 'app.bsky.embed.images',
      images,
    };
  }

  const result = await agent.post(postPayload);
  const [, did, , rkey] = result.uri.split('/');
  const handle = process.env.BLUESKY_IDENTIFIER;

  return {
    platform: 'bluesky',
    id: result.uri,
    url: `https://bsky.app/profile/${handle}/post/${rkey}`,
  };
}

module.exports = { post };
