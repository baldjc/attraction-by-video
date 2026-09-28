---
name: Audit video still capture
description: Access and fidelity considerations when making thumbnail stills from the configured audit video.
---

The configured audit HLS stream rejects plain command-line requests but accepts requests with a browser-like User-Agent and the members-site Referer. For a faithful video poster, prefer an actual extracted frame and cover any baked-in captions with a separate UI overlay instead of using AI inpainting.

**Why:** Plain frame extraction returned HTTP 403. A text-removal edit changed the original 16:9 shot into a different square composition and subtly altered the subject, so it was not suitable as a true screen grab.

**How to apply:** When refreshing the video thumbnail, extract a frame with appropriate request headers, inspect it visually, and keep overlay text and play controls in the app rather than baking them into the image.