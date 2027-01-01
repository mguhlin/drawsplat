# Use SplatWorks on your computer

[Download desktop apps](../pages/download.html#desktop-apps) · [Use browser apps](../studio/index.html)

## Choose an app

**SplatWorks Desktop** combines fourteen apps in one window:

- **ListSplat:** lists and databases.
- **GridSplat:** spreadsheets, formulas and charts.
- **WriteSplat:** documents and writing.
- **ShowSplat:** slides and presentations.
- **LayoutSplat:** publications, books and page layouts.
- **PlanSplat:** tasks, courses and study plans.
- **PDFsplat:** PDF editing and local OCR.
- **CipherSplat:** file and text encryption.
- **GIFsplat:** animated GIFs.
- **QRSplat:** QR codes.
- **ImageSplat:** images, layers and background removal.
- **AudioSplat:** multitrack audio, recording and WAV/MP3 export.
- **VideoSplat:** video timelines, titles, captions and local export.
- **MediaSplat:** trim, split, join, transcribe and add subtitles.

The app opens on **Home**, with the SplatWorks logo in the center and app choices around it. Choose an app, then return **Home** or use the **Apps** menu whenever you want to switch. Each workspace stays open. GIFsplat, CipherSplat,
QRSplat, ImageSplat, AudioSplat and VideoSplat are also available as separate
smaller downloads. [Browser apps](../studio/index.html) remain available without
installation; use those editions for Google Drive and Calendar connections.

In SplatWorks Desktop, office apps share GridSplat’s colors. Tools use AudioSplat’s **DrawSplat™ Tools** header and rainbow bar. Each app keeps its own menus, icons and editing controls.

## Recording in VideoSplat

In SplatWorks Desktop, choose **Record video**, then set up camera/microphone access or choose a recording mode first. Allow the requested devices in the permission prompt. If access is blocked, check your system privacy settings and retry. Turn off devices you do not need in the recorder; available recording modes depend on your computer. VideoSplat chooses a recording format your system supports.

## What’s planned next

More desktop apps are planned. We’re also improving file compatibility, everyday editing and saving, and how apps work together. Additional tools will be added as their local features are ready. The current downloads remain preview builds.

## Install and open

- **Windows:** download the Windows setup file, open it and follow the installer.
- **Mac:** download the disk image, open it and drag the app to Applications. Requires macOS 14 or later; supports Intel and Apple silicon.
- **Linux:** download the Debian package and open it with your software installer, which adds the required system libraries. Other Linux distributions can use the portable archive from “Other formats.”

These are preview builds. Windows and Mac may show publisher warnings. If your school manages the computer, ask your technology team to approve installation.

The desktop apps run locally after installation. You do not need an account, Python, Node.js or Go. Optional online features need an internet connection.

## Open a file and save your work

Use the app's Open or Choose files control. Use Save or Save As to choose where your work goes. You can also press **Ctrl+S** (Windows/Linux) or **Command+S** (Mac). In PlanSplat, choose **Backups & settings → Download planner backup**, or use that shortcut. Keep your original until you have checked the saved copy. Desktop apps keep unsaved work in memory and do not create automatic recovery copies.

In CipherSplat, enter a password or import an OpenPGP key, then add your content. Files are processed and saved automatically when credentials are ready. Text results can also be copied. Keep your password or private key somewhere safe; a forgotten password cannot be recovered.

ShowSplat exports WebDeck HTML for presenting in a browser. Export HTML or PDF and open it in your browser to print. GridSplat project files preserve sheet data, formulas and cell formatting; export charts and picture graphs as images to keep their appearance.

AudioSplat and VideoSplat can save portable editable projects. In MediaSplat, process the media, then save each output or **Save all as ZIP**. Keep the app open until your saves finish. MediaSplat accepts up to 256 MiB of source media at a time. ImageSplat includes the Fast background-removal model. Speech models are optional downloads: enable online connections in Settings to obtain one before using it offline.

## Need help?

Open Help inside the desktop app, or [contact support](../pages/contact.html). Include the app name, your operating system, and what you were trying to do. Use a sample file when reporting a problem; keep private files and passwords to yourself.

School-wide installation and hosting instructions are in the [technology admin guide](../wiki/for-technology-admins.html).

## Receiving security updates

The combined suite is v1.0.0-rc.24. The six standalone apps are at 1.0.0-rc.9.
Home can open office files and shows which apps have unsaved changes in this session.
In WriteSplat, choose Save project and check for the saved filename before closing.
Save or export your work, download the complete replacement for your platform,
and verify its SHA-256 sidecar before installing. Browser-site changes do not
patch an installed copy. Publisher signing and physical-device qualification
remain separate from automated platform checks.
