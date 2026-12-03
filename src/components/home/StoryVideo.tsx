"use client";
import { useStore } from "@/components/providers/StoreProvider";

/** YouTube ID from watch, youtu.be, shorts or embed links. */
export function youtubeId(url?: string) {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m?.[1] ?? null;
}

/** Our Story film. Plays the uploaded video; a YouTube link set in admin (Website content → Our Story video) takes its place. */
export function StoryVideo() {
  const { content } = useStore();
  const id = youtubeId(content.storyVideo);
  return (
    <section className="container-x pb-20 md:pb-28">
      <p className="eyebrow mb-4 text-forest-600">Watch our story</p>
      <div className="relative aspect-video overflow-hidden rounded-[28px] bg-forest-950 shadow-xl md:rounded-[36px]">
        {id ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`}
          title="Pure Harvest: our story"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
        ) : (
          <video
            className="absolute inset-0 size-full object-cover"
            src="/video/our-story.mp4"
            poster="/video/our-story-poster.jpg"
            controls
            playsInline
            preload="metadata"
            aria-label="Pure Harvest: our story"
          >
            Your browser cannot play this video. <a href="/video/our-story.mp4">Download it here</a>.
          </video>
        )}
      </div>
    </section>
  );
}
