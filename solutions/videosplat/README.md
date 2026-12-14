# VideoSplat™

**Current documentation:** [SplatWorks Wiki](https://drawsplat.org/wiki/) — setup, installation, licensing, free apps, OAuth, and district privacy review.


Latest packaged release: **v3.1.31**. The ZIPs include current labelled controls and October 9 creative-tool updates alongside the existing acceleration and recording fixes. [Downloads](../../pages/download.html) · [Live update notes](../../docs/release-notes/2026-09-23-tool-updates.md)


VideoSplat™ is DrawSplat's private, local-first video editor for the browser. The current milestone
implements the offline editor shell, versioned project documents, autosave,
recovery, portable project files, privacy diagnostics, zero-egress controls, and
local video/audio/image ingestion with metadata, thumbnails, waveforms, preview,
and initial timeline placement.

The timeline now supports clip selection, seeking, zoom, split, duplicate, delete,
numeric move/trim/source-offset editing, bounded undo/redo, and track visibility,
mute, and lock controls. The offline optimizer creates editing proxies or smaller
downloadable WebM copies without overwriting or uploading original footage; see
`docs/decisions/0002-local-video-optimization.md`.

VideoSplat also imports/exports SRT and WebVTT captions and renders the layered
timeline—including transforms, titles, effects, transitions, and mixed audio—to a
local video file. **Auto** export tries hardware-preferred WebCodecs encoding, then software encoding, and falls back to the compatible Canvas/MediaRecorder path if needed. Supported WebM (VP8/VP9 with Opus) and MP4 (AVC/AAC) can export directly with frame-based processing and mixed audio. Hardware selection is a browser hint, not proof of a particular GPU.

Choose **CPU · software frame encoding** or **Compatible** when needed. Compatible export renders on a playback clock; MP4/OGM conversion uses the local MediaSplat engine when required. OGM always uses this compatible path. No media is uploaded.

The local recorder captures a shared screen, camera, or screen with a camera overlay,
plus an optional microphone and browser-supported shared tab/system audio. Recordings
can be paused, resumed, canceled, or added directly to the media bin and timeline.
Permissions are requested only after the user presses Start recording; captured media
uses the same private browser storage and editing workflow as imported files. The
launch checklist grants permission before device discovery, lets the user choose a
specific headset microphone, and carries that choice into the recorder.
Screen-only recording preserves the browser display track directly so capture
continues when the user switches to the selected tab; camera-overlay composition
is documented as requiring VideoSplat to remain visible.
The browser screen-share chooser opens directly from the Start recording gesture;
the optional countdown begins only after the user has selected a capture source.
Camera/microphone readiness and the selected input are remembered in session
storage after splash setup. The recorder distinguishes this reusable session grant
from the browser-mandated screen/tab chooser required for every display capture.
The recorder uses a compact, non-scrolling setup layout on shorter laptop and
tablet viewports while retaining the larger preview on taller screens.
Large Browser tab, Application window, and Entire screen cards provide a clear
display-surface preference before the browser's mandatory secure chooser opens.
After capture stops, a local visual crop review lets the user drag over the
recorded frame, apply common crop presets, and either re-encode only that region
or keep the full recording before adding it to the timeline. The crop encoder
keeps its decoder attached off-screen and routes the recording's decoded
microphone/system audio through a stable Web Audio clock to prevent stutter, with
direct media-track capture as a compatibility fallback.
MediaRecorder WebM files with missing duration headers are probed to their encoded
end during import so cropped recordings retain their full timeline length instead
of receiving the generic ten-second fallback.

## Video size, length, and export limits

These limits are also available under **About → Video size & length limits**.

| Operation | Current limit or behavior |
| --- | --- |
| Import media or add a recording to the timeline | Videos and recordings have no fixed file-size cap; browser storage and memory apply. Audio and images: 512 MB per file. |
| Generate automatic captions | Up to 120 minutes (2 hours) per selected clip; the source file must also be no larger than 512 MB. English speech and browser-decodable audio are required. |
| Record, edit a timeline, or export | No fixed duration cap. Available browser memory and storage determine practical limits; large or long videos can still fail. |
| Export resolution | A warning appears above the pixel count of 4K (3840 × 2160); this is a memory warning, not a hard resolution cap. |
| Export frame rate | The interface offers 1–60 fps. |

For longer caption jobs, split the timeline clip into sections of **120 minutes or
less** and generate captions separately for each section. Trimming or splitting
timeline clips does not reduce the underlying source file's size; a source larger
than 512 MB must first be made into smaller files. Audio is decoded in windows of at most 25 seconds. Completed sections are saved locally for resume, with partial SRT downloads available. Compatibility decoding for older browsers is limited to 30 minutes and 64 MiB; longer sources require streaming codec support.

Timeline rendering runs in real time: a **30-minute timeline takes roughly 30
minutes to render**. MP4 and OGM require additional local conversion time after
rendering. Keep the export dialog open until the output is ready. Browser memory
and storage can run out even when a job meets the explicit limits.

Generated captions are permanently embedded in an exported video after choosing
**Add subtitles to timeline** and exporting with **Burn in subtitles** enabled
(the default). The 120-minute caption-generation limit is separate from export
duration; a longer timeline can contain captions generated for multiple clips.

## Development

```bash
npm install
npm run dev
```

Verification:

```bash
npm test
npm run build
npm exec --bin-links=false playwright install chromium
npm run test:e2e
```

See `PRODUCT_ANALYSIS.md`, `IMPLEMENTATION_PLAN.md`, and
`docs/privacy/PRIVACY_AUDIT.md` for product and privacy decisions.
Release boundaries and recovery procedures are documented in
`docs/BROWSER_SUPPORT.md`, `docs/NETWORK_INVENTORY.md`, and
`docs/USER_RECOVERY_GUIDE.md`.

The production app is hosted at `/solutions/videosplat/` and is designed for static
hosting with no required backend.

## License

VideoSplat is part of DrawSplat and is licensed under AGPL-3.0-or-later.

## Burn in subtitles

Choose **File → Burn in subtitles…**, select an SRT/VTT file, and adjust font size, bottom margin, outline, optional black background, and timing offset. Add the captions to the timeline and preview them. In **File → Export video…**, keep **Burn in subtitles** checked to make visible captions permanent in the output; uncheck it to export without captions. Hidden caption tracks are excluded. Captions remain editable in saved projects, and **Save captions as SRT** still exports a separate subtitle file.

Sizes and margins scale from a 1080p reference. Positive timing offsets delay captions; negative offsets advance them and clip cues at time zero. Imports use plain text (formatting tags are removed). In VideoSplat, timing is relative to the project timeline, and imports append to existing captions. Burn-in requires re-encoding and can take time on long videos. This feature imports existing subtitles; it does not transcribe audio.

## Timeline view and recording sound

The fixed timeline toolbar includes **− / +** to shrink or enlarge only the timeline view, and **Fit timeline** to show the full sequence. Zoom does not change clip duration, output resolution, or the video preview.

The recorder remembers the chosen microphone across recorder openings in the browser session and shows an audio level meter, including in its floating controller. If it reports no audio, check the selected microphone and whether shared-tab sound is enabled. New recordings are appended after existing clips, and the playhead moves to the new recording for review. Starting the recorder pauses existing timeline playback. After stopping, use **Play recording with sound** to check the recording before adding it to the existing timeline. Exports stop with an error if an audio source cannot be connected, rather than silently continuing without it.

## Automatic subtitles

Select a video or audio clip on the timeline, then choose **File → Generate subtitles…**. In the recorder review, you can also check **Generate subtitles when adding this recording (English)**. Review the words and timing, download a clip-relative SRT, or add a new caption track at the clip’s timeline position. Use **File → Save captions as SRT** for project-relative timestamps and the export dialog to burn captions into video.

English speech is transcribed locally. First use downloads the selected Whisper model (Tiny ≈42 MB, Small ≈250 MB, Medium ≈990 MB, or optional Large v3 Turbo ≈1.1 GB) from Hugging Face; the app also loads its bundled speech engine. Model files are cached when storage permits. No media or caption text is uploaded. Requires browser-decodable audio, up to 120 minutes (2 hours) per clip and 512 MB per file. Progress and cancellation are available; automatic captions need review.

Rebuilding requires the sibling `solutions/shared/subtitles` source package, included in self-host bundles. See its README for model licensing, privacy, cache behavior, and detailed limits.

Export progress uses an animated purple bar with a percentage and elapsed time. After enough progress is available, it estimates the current stage’s remaining time and total in minutes or hours. Fast export reports processed frames and can run faster than playback. Compatible exports use playback-time rendering and show local conversion as a separate stage when required. Estimates adapt to the measured speed and pause when progress updates stop arriving. Cancel stops rendering or conversion, and you can retry the export.

Choose **English speech model** before generating: Small is the default balance of accuracy and speed, Tiny is fastest, Medium offers a larger accuracy-focused engine, and Large v3 Turbo is an optional advanced choice for capable desktops. Unselected models do not load or run; keeping these choices does not slow down transcription with another model. All run locally. Larger models need more memory and time. Your choice is remembered, and saved progress is separate for each model; choose Tiny to restore transcripts made before model selection was added.

To use a model already on your device, select **English speech model → Use local
GGML model (.bin)…**, choose your Whisper `.bin` file, and generate. This uses the
bundled whisper.cpp engine, with no model download or upload. Models may be up to
2 GB; Medium needs substantial memory and can take much longer than the recording. Smaller or quantized
models are more suitable for limited devices. Reselect the model after reopening
to resume saved progress. GGUF/ONNX files are not supported by this option.

## GPU-assisted transcription

**Auto** checks for a usable WebGPU adapter and uses it for English speech recognition when supported. NVIDIA is not required. **CPU · compatibility mode** skips GPU detection; local GGML models also remain CPU-based. If GPU initialization or inference fails, transcription retries the current window on CPU while keeping completed checkpoints.

Backend status shows the selected engine. GPU model variants can require larger downloads and more memory than the CPU sizes listed above; the model picker shows GPU download estimates. CPU fallback may download a separate variant. Media and transcript text stay on your device. Performance depends on the browser, drivers, model, and hardware; GPU availability does not guarantee faster results.

See [local acceleration details](../../docs/media-acceleration.md). MediaSplat's FFmpeg trimming, joining, and subtitle burn-in are unchanged.

Recording review includes **Download original recording**, available before adding to the timeline and after an import or storage failure. Save this copy before closing the recorder. Large videos are hashed in small chunks without allocating a whole-file buffer.

The September 24 recording follow-up checks encoded WebM duration even when browser metadata reports a finite value, and warns in review when saved video is substantially shorter than active capture time. See [findings and validation limits](docs/RECORDING_FOLLOWUP_2026-09-24.md). Existing timeline clips are not automatically extended because they may have been intentionally trimmed.

To recover the source from an existing project, select its item in **Media**, then choose **File → Download original media**. This saves the stored source bytes without applying the timeline’s trim or duration.

September 29 functionality audit: insert/overwrite now preserve unaffected footage, track locks protect selected clips, and invalid project files are rejected before replacing the current edit. See [audit findings and verification limits](docs/BUG_HUNT_2026-09-29.md).

The September 29 media-safety follow-up preserves source media when removing it
from a project, so Undo and other saved projects can still use it. To permanently
remove stored sources, use **About → View privacy details → Clear all local project
data and media** (this clears every local project and source). Locked tracks are
also protected during media import/removal, completed files survive a later batch
import failure, and autosave reports success only after storage commits.

## Timeline markers

Inspired by FilmCraft's named, colored markers, VideoSplat now supports local
project bookmarks. Move the playhead to a useful moment and choose **Add marker**
or press **M**. **Markers** opens the list, where you can rename a bookmark,
change its time and color, jump to it, or delete it. **Previous marker** and
**Next marker** navigate in time order; clicking a diamond on the ruler also
jumps to that bookmark. Marker times align to the project's frame rate.

Markers save through the existing autosave and `.videosplat.json` project-copy
workflow and participate in Undo/Redo. They are optional version-2 project data,
so older projects open without changes or a database migration. Invalid marker
data is rejected before an imported project replaces your current work.

Markers stay at their recorded timeline timestamps when clips move or ripple.
A bookmark beyond the current video duration remains in the list for editing,
but its Go to action is disabled. Markers do not extend the video, modify clips,
or appear in rendered exports. MLT interchange does not carry these bookmarks;
use `.videosplat.json` to preserve them.

The M shortcut is inactive while typing or using a dialog. Source media,
recording, captions, effects, and export engines retain their existing paths.
This is an independent workflow addition inspired by
[FilmCraft](https://github.com/storytold/filmcraft); it adds no FilmCraft code,
assets, codecs, or runtime dependencies.

### Instagram framing and ClipSplat

The recorder's **Recording frame** selector offers Reel/Story (9:16), portrait
Feed (4:5), and the existing Original/free-crop mode. Instagram modes show a
capture guide; after stopping, drag to reposition the fixed-ratio frame. The
original capture remains available for download.

**Put into ClipSplat** crops the selected portion, stores the video and original
locally in IndexedDB, closes the recorder, and loads ClipSplat in a new tab with
the matching format selected. Browsers require reserving that tab during the
button click, so a preparation tab may appear before ClipSplat loads. Keep
VideoSplat visible during cropping for smooth video; cropping runs in real time.
No recording is uploaded. Both apps must run on the same origin and browser
profile. ClipSplat's 1 GB source limit and available browser storage apply.
Blocked pop-ups or failed storage leave review and the original download intact.
ClipSplat removes the transfer after successful video decoding and offers the
uncropped original under **Save original recording**.

## Distribution updates

The SplatWorks v3.1.53 self-host release is rebuilt from maintained browser
sources and locked dependencies. Install the complete replacement package,
including its shared runtime assets and notices, after exporting or backing up
your work. Browser-site updates do not patch an existing download. Native
installers are versioned separately on the download page.

[Release scope and update guidance](../../docs/release-notes/RELEASE_NOTES_v3.1.53.md)
