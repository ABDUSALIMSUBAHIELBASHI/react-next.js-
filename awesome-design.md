# Awesome Design System

## Design direction

Create a polished, personal portfolio for a full-stack developer: confident and
modern, but calm enough that the work, writing, and contact details remain the
focus. Use a restrained green accent, clear hierarchy, generous spacing, and
real portfolio photography. Avoid decorative motion that competes with reading.

## Color tokens

| Purpose | Light theme | Dark theme |
| --- | --- | --- |
| Page background | `#f5f7f4` | `#0c1512` |
| Surface | `#ffffff` | `#111f1a` |
| Raised surface | `#edf3ee` | `#182b24` |
| Border | `#d8e2da` | `#2a4036` |
| Main text | `#17241d` | `#f2f7f3` |
| Muted text | `#5f7066` | `#a6b8ad` |
| Accent | `#087f68` | `#6ee7c4` |
| Secondary accent | `#668d19` | `#d3ec7a` |

Use the accent for actions, links, focus indicators, and small highlights—not
large blocks of body text. Keep borders and shadows subtle in both themes.

## Typography and layout

- Use the system font stack; do not require a remote font to render the page.
- Keep body copy readable with relaxed line height and a constrained measure.
- Use a responsive container capped at approximately `1240px`.
- Give sections consistent vertical spacing and clear eyebrow/title hierarchy.
- Use four columns for service and skill cards on wide screens, two columns on
  medium screens, and one column on narrow screens.
- Use three project columns on wide screens, then two and one as space narrows.
- On small screens, show the hero introduction before the portrait.

## Components and interaction

- Keep the sticky header compact, with an accessible collapsible mobile menu.
- Make primary actions visually prominent; keep secondary actions quieter.
- Use consistent rounded surfaces, borders, and restrained hover elevation.
- Keep project links visibly identifiable and keyboard accessible.
- Keep form labels persistent, inputs comfortable to tap, and status messages
  readable without relying on color alone.
- Preserve the contact form's existing message-saving and email-delivery
  behavior; visual changes must not imply delivery succeeded when it did not.
- Respect `prefers-reduced-motion` and avoid essential information in animation.

## Accessibility and localization

- Maintain visible keyboard focus and sufficient text/background contrast.
- Use meaningful alternative text for informative images.
- Preserve English, Arabic, and French translations and Arabic right-to-left
  layout. Use logical properties such as `margin-inline` and `padding-block`.
- Keep touch targets comfortably sized and prevent horizontal overflow on
  narrow screens.

## Quality checks

- Check both themes at desktop, tablet, and mobile widths.
- Verify the navigation, project links, contact form states, and admin entry.
- Run `npm run build` and `npm run lint` after UI changes.
