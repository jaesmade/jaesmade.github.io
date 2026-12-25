---
name: Blue developer portfolio
description: Josh Andrew Esmade’s web projects, profile and contact details.
colors:
  paper: "#f6f8fc"
  ink: "#10254a"
  text: "#495c77"
  blue: "#185bda"
  card: "#ffffff"
  line: "#dce3ed"
  wash: "#dbe8ff"
  chip: "#eef4ff"
  dark-paper: "#0d1729"
  dark-ink: "#eff6ff"
  dark-card: "#18263e"
  dark-blue: "#94bdff"
typography:
  display:
    fontFamily: "Manrope Variable, Segoe UI, sans-serif"
    fontSize: "clamp(44px, 4.7vw, 76px)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.055em"
  body:
    fontFamily: "Inter Variable, Segoe UI, sans-serif"
    fontSize: "15px"
    lineHeight: 1.5
rounded:
  control: "10px"
  card: "18px"
  panel: "20px"
---

# Blue developer portfolio

The home page leads with web projects. Navy text and cobalt controls sit on a cool off-white background with thin arcs. The toolbox and project grid share a pale blue surround. Use the local portrait, project screenshots and technology marks in their original colors. Serve Manrope for headings and Inter for body text locally.

## Layout

- Above 1120px, place the profile, social links, theme control, navigation and résumé in a left column. Keep the main content within the 1630px shell.
- On smaller screens, move the profile and navigation above the content. At 930px, switch the four-column grid to two columns. At 700px, stack cards. At 520px and below, arrange all six navigation links in two rows.
- Use a double-width featured project with a screenshot, a short task description and rotation controls. On phones, show the screenshot above the description and place the live website and related web projects next.
- Show Philippine time by the portrait. About connects education and project experience to the work, certificates and résumé. Skills highlights the primary stack and expands related projects under each group. Certificates shows dated webinar thumbnails. Certificates and the résumé share a zoomable viewer with fullscreen, open and download controls. The portrait résumé fits the viewer width. When updating a PDF, render its matching WebP preview and thumbnail from the same document. Each page has its own heading, URL and navigation state.
- Projects opens with a web-first screenshot gallery. Combine search, category and technology filters, then share a project through its own URL. Contact groups the email action, clipboard feedback and social destinations.

## Interaction

- Preserve visible keyboard focus and restore focus after closing dialogs. Support keyboard controls in tabs and screenshot galleries.
- Pause automatic rotation during focus, hover, and project inspection. Respect reduced motion and provide previous, play or pause, and next controls.
- Keep page, filter, card, zoom and theme transitions short and disable them with reduced motion.
- Keep dark mode on the same layout. Use the lighter blue for text links and white text on filled cobalt actions.

The runtime values live in CV_front/src/index.css and the component stylesheets.
