# attraction-by-video (attractionbyvideo.com landing site)

## Video rule

Every video on a landing, home or lead page uses
`artifacts/abv-landing/src/components/UnmuteFromStartVideo.tsx`. Never put a
raw `<iframe>` or `<video>` for a page video.

```tsx
<UnmuteFromStartVideo
  src="https://iframe.mediadelivery.net/embed/712748/<videoId>"
  title="What the video is"
  dataVideo="tracking-key"   // optional
  lazy                       // for videos below the fold
/>
```

It autoplays muted under a "Click to listen" / "Tap to listen" overlay. The
first click restarts the video from 0:00 with sound, so every visitor hears the
message from the first word; after that the player's controls work normally.
It handles Bunny Stream, YouTube, Vimeo and .mp4/.m3u8 files, adds the
autoplay/mute/playsinline parameters itself, and works on iOS Safari.
