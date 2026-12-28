import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output } from "mediabunny";

const SIDE = 540; // short side, enough for a phone-sized player
const RATE = 900_000;

/** Makes a video light before it is uploaded: 540p, about 7 MB a minute.
    Gives back the file as it was when it is light already, or when this
    browser can't do it without losing the picture or the sound. */
export async function lighten(file: File, onProgress: (p: number) => void): Promise<Blob> {
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  try {
    const [video, audio, dur] = await Promise.all([input.getPrimaryVideoTrack(), input.getPrimaryAudioTrack(), input.computeDuration()]);
    if (!video || (file.size * 8) / dur < 1_300_000) return file;
    const w = await video.getDisplayWidth();
    const h = await video.getDisplayHeight();
    const k = Math.min(1, SIDE / Math.min(w, h));
    const even = (n: number) => 2 * Math.round((n * k) / 2);
    const target = new BufferTarget();
    const job = await Conversion.init({
      input,
      output: new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target }),
      video: { width: even(w), height: even(h), fit: "fill", codec: "avc", bitrate: RATE, frameRate: 30, forceTranscode: true },
      audio: { codec: "aac" },
      showWarnings: false,
    });
    if (!job.isValid || job.discardedTracks.some((t) => t.track === video || t.track === audio)) return file;
    job.onProgress = onProgress;
    await job.execute();
    return target.buffer && target.buffer.byteLength < file.size ? new Blob([target.buffer], { type: "video/mp4" }) : file;
  } catch (e) {
    console.warn("lighten", e);
    return file;
  } finally {
    input.dispose();
  }
}
