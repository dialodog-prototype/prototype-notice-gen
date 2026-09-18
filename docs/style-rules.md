# Style Rules

- Keep the bundled monochrome LoFi foundation with system fonts, restrained spacing, borders, and radii.
- Do not add gradients, decorative shadows, branded colors, ornamental imagery, or polish.
- Read/unread rows expose semantic `data-state`; unread rows use a restrained pale background without a visible read-status label.
- The App shell is centered and capped at 480px without introducing a Web product branch.
- Reuse component and layout styles before adding notice-specific rules to `styles/pages/notice.css`.
- The photo viewer is an App bottom sheet and may occupy the full viewport height.
- App toast feedback appears at the exact center of the screen.
- In-app push cards use the existing monochrome surface, border, spacing, and radius tokens. They stack at the top of `news-home` without branded color, decorative shadow, or overlay treatment.
