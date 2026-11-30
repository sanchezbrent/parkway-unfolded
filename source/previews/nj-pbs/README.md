# NJ PBS article mockup

This is a separate presentation preview for discussion, not an NJ PBS CMS
integration or a replacement for the standalone application. It is labeled
Design preview and requests `noindex,nofollow` on both documents. This is an
indexing request, not access control. Headline, credits and final address are
provisional.

The About panel ends with compact draft credits from `credits.js`: a creator
credit for Brent Sanchez, a Special thanks placeholder and a maps/data note.
There is no separate title or jump link. These appear only in the preview. Confirm
names and roles with the owner before moving credits into the main application.

Run `python3 source/build.py` at the repository root. The build writes
`previews/nj-pbs/` (ignored by Git), which Pages stages alongside the original
homepage. Open `/previews/nj-pbs/` through a local HTTP server.

`article.html`, `preview.css` and `preview.js` provide the surrounding article.
The build copies the current generated app to `interactive.html`, adjusts
relative asset/download paths, and adds `embed.css` only to that copy. The
standalone `index.html` is unchanged. Expansion resizes the existing iframe
without reloading it. Escape and the toolbar button return to the article;
an open app dialog handles its own Escape first. Keyboard focus stays in the
expanded interactive and returns to its opening control on close.

The three introductory shapes come from canonical records 5483, 5687 and
5496. The builder retains all vertices, uses uniform scale and translation,
and preserves north up. The iframe retains all five original JSON blocks.

The masthead and navigation reference https://njpbs.org/ and its article
layout as inspected November 30, 2026. The unmodified horizontal logo was
retrieved from https://njpbs.org/brand/njpbs-horizontal-white.svg on that
date solely for this labeled layout mockup. No reuse license or endorsement
is claimed. Obtain the publisher's approved branding, credits, hosting
requirements and accessibility review before final integration.

This packaged preview is same-origin so its focus handling can reach the
frame. A cross-origin publisher embed would need a coordinated message
interface and testing in the actual CMS. Sharing currently produces the
preview interactive's own URL; final host addresses are not invented here.
