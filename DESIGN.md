---
name: Blue developer portfolio
description: Josh Andrew Esmade’s web projects, profile and contact details.
colors:
  paper: "#f6f7f5"
  ink: "#10274e"
  text: "#4b5d76"
  blue: "#185bda"
  card: "#ffffff"
  line: "#dce3ed"
  wash: "#d5e4ff"
  chip: "#eef4ff"
  dark-paper: "#101a2c"
  dark-ink: "#eff6ff"
  dark-card: "#1e2c43"
  dark-blue: "#94bdff"
typography:
  display:
    fontFamily: "Segoe UI, sans-serif"
    fontSize: "clamp(44px, 4.8vw, 78px)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Segoe UI, sans-serif"
    fontSize: "15px"
    lineHeight: 1.45
rounded:
  control: "10px"
  card: "18px"
  panel: "20px"
---

# Blue developer portfolio

The home page leads with web projects. Navy text and cobalt controls sit on warm white with thin arcs in the background. The toolbox and project grid share a pale blue surround. Use the local portrait, project screenshots and technology marks in their original colors.

## Layout

- Above 1120px, place the profile, social links, theme control, navigation and résumé in a left column. Keep the main content within the 1630px shell.
- On smaller screens, move the profile and navigation above the content. At 930px, switch the four-column grid to two columns. At 700px, stack cards. At 520px and below, arrange all six navigation links in two rows.
- Use a double-width featured project with a screenshot, a short task description and rotation controls. Put the live website and related web projects directly after it on small phones.
- About presents the biography, education and résumé. Skills groups technologies by area. Certificates lists webinar participation and links to each PDF. Each page has its own heading, URL and navigation state.
- Projects pairs a filterable list with a preview and a detail dialog. Contact groups the email action, clipboard feedback and social destinations.

## Interaction

- Preserve visible keyboard focus and restore focus after closing dialogs. Support keyboard controls in tabs and screenshot galleries.
- Pause automatic rotation during focus, hover, and project inspection. Respect reduced motion and provide a manual advance control.
- Keep dark mode on the same layout. Use the lighter blue for text links and white text on filled cobalt actions.

The runtime values live in CV_front/src/index.css and the component stylesheets.
