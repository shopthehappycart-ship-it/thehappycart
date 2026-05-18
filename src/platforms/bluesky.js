const { BskyAgent, RichText } = require('@atproto/api');
const axios = require('axios');

async function post({ text, mediaUrls = [] }, credentials) {
  const { identifier, password } = credentials;

  if (!identifier || !password) throw new Error('Bluesky credentials not configured');

  const agent = new BskyAgent({ service: 'https://bsky.social' });
  await agent.login({ identifier, password });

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
        return { image: blobRes.data.blob, alt: '' };
      })
    );
    postPayload.embed = { $type: 'app.bsky.embed.images', images };
  }

  const result = await agent.post(postPayload);
  const rkey = result.uri.split('/').pop();

  return {
    id: result.uri,
    url: `https://bsky.app/profile/${identifier}/post/${rkey}`,
  };
}

module.exports = { post };
