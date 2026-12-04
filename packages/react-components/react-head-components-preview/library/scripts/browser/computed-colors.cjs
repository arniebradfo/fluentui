async function normalizeComputedColors(page, values) {
  return page.locator('body').evaluate((body, input) => {
    const doc = body.ownerDocument;
    const probe = doc.createElement('span');
    probe.hidden = true;
    // The captured colors already reflect forced-colors mode. Don't force them again on the probe.
    probe.style.forcedColorAdjust = 'none';
    body.append(probe);
    const styles = doc.defaultView.getComputedStyle(probe);
    const colorFunction = /\b(?:rgba?|oklch|color)\([^()]*\)/g;
    const normalize = value => {
      if (Array.isArray(value)) {
        return value.map(normalize);
      }
      if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, normalize(entry)]));
      }
      if (typeof value !== 'string') {
        return value;
      }

      return value.replace(colorFunction, color => {
        probe.style.removeProperty('color');
        probe.style.color = `color(from ${color} srgb r g b / alpha)`;
        const computed = styles.color.match(/^color\(srgb ([^)]*)\)$/);
        if (!probe.style.color || !computed) {
          throw new Error(`Could not normalize computed color ${color}`);
        }
        // Avoid canvas premultiplication, which loses channel precision at low alpha.
        const [channels, alpha = '1'] = computed[1].split('/');
        const bytes = channels.trim().split(/\s+/).map(Number);
        bytes.push(Number(alpha));
        if (bytes.length !== 4 || bytes.some(channel => !Number.isFinite(channel))) {
          throw new Error(`Invalid sRGB channels for ${color}: ${computed[0]}`);
        }
        return `#${bytes
          .map(channel =>
            Math.round(Math.max(0, Math.min(1, channel)) * 255)
              .toString(16)
              .padStart(2, '0'),
          )
          .join('')}`;
      });
    };
    try {
      return normalize(input);
    } finally {
      probe.remove();
    }
  }, values);
}

module.exports = { normalizeComputedColors };
