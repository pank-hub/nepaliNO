# Video blocks

In News **Article Content** or Guide **Guide Content**, insert **Video** and
provide a descriptive title. Choose one mode:

- **Embed a YouTube video:** use an HTTPS YouTube `watch?v=`, `youtu.be/`,
  `/shorts/`, or `/embed/` URL. The player loads only when the reader activates
  it; the direct link remains available.
- **Link to a video:** use an HTTPS URL without credentials for Vimeo, Facebook,
  Reels, or other providers. These are ordinary external links, not embeds. An
  editor-supplied cover image is optional. Sanity image assets are publicly
  accessible by URL as soon as uploaded, even in drafts; do not upload
  confidential material.

Vimeo inline playback is deferred: one test showed "Rights issue" and a
separate public sample played briefly and then showed "Player error". The cause
was not established, so Vimeo remains link-only for this release. MP4 uploads
and WebVTT captions are also deferred because Sanity-hosted playback and
captions were not verified in authenticated Draft Preview.

## Local review

Start `astro dev --background` and open `/dev/video-test/` for the News view,
`?view=guide` for the Guide view, and add `preview=1` to exercise the shared
views' preview presentation. This fixture uses no Sanity drafts and is not
served outside development. The preview switch tests presentation only; it
does not bypass or exercise authenticated Preview routes.

Before release, review the privacy notice for the YouTube connection made
after activation. Verify the hosted Studio, public pages, and authenticated
Preview separately.
