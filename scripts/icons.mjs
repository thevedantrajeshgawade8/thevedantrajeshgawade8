import * as simpleIcons from 'simple-icons';

const CUSTOM_ICONS = {
  // Minimal 4-point AI spark + orbital nodes
  'custom:genai':
    'M12 2L14.2 8.2L20.5 10.5L14.2 12.8L12 19L9.8 12.8L3.5 10.5L9.8 8.2L12 2ZM19 15L19.9 17.1L22 18L19.9 18.9L19 21L18.1 18.9L16 18L18.1 17.1L19 15ZM5.5 3L6.2 4.8L8 5.5L6.2 6.2L5.5 8L4.8 6.2L3 5.5L4.8 4.8L5.5 3Z',
  // Minimal neural network / ML graph
  'custom:ml':
    'M5 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm0 9a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm14-4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM12 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7.2 7.1l2.9-1.1m-2.9 10.9l2.9 1.1m-2.7-9.6l9.2 3.1m-9.2 4.1l9.2-3.1M13.9 6.6l2.9 3.6m-2.9 7.2l2.9-3.6',
  // Minimal VS Code ribbon
  'custom:vscode':
    'M17.5 2.2L21.5 4.1V19.9L17.5 21.8L8.8 13.8L4.5 17.1L2.5 16L6.6 12L2.5 8L4.5 6.9L8.8 10.2L17.5 2.2ZM17.5 6.5L11.7 12L17.5 17.5V6.5Z',
  // Minimal Antigravity levitating A-prism
  'custom:antigravity':
    'M12 2.5L20.5 19.5H16.8L12 9.6L7.2 19.5H3.5L12 2.5ZM8.5 16.5H15.5L14.2 19H9.8L8.5 16.5ZM12 12.2A1.6 1.6 0 1 1 12 15.4A1.6 1.6 0 0 1 12 12.2Z',
  // Minimal LinkedIn rounded glyph
  'custom:linkedin':
    'M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.5 17V10.5H6.2V17H8.5ZM7.35 9.4A1.35 1.35 0 1 0 7.35 6.7A1.35 1.35 0 0 0 7.35 9.4ZM17.8 17V13.1C17.8 11.1 16.7 10.1 15.1 10.1C13.8 10.1 13.2 10.8 12.9 11.3V10.5H10.6V17H12.9V13.6C12.9 12.7 13.1 11.9 14.2 11.9C15.3 11.9 15.4 12.9 15.4 13.7V17H17.8Z'
};

/**
 * Resolves an SVG path string (24x24 viewBox) and stroke/fill mode for a given icon key.
 * @param {string} iconKey
 * @returns {{ path: string, isStroke: boolean }}
 */
export function resolveIcon(iconKey) {
  if (iconKey.startsWith('custom:')) {
    const path = CUSTOM_ICONS[iconKey] ?? CUSTOM_ICONS['custom:genai'];
    return {
      path,
      isStroke: iconKey === 'custom:ml'
    };
  }

  const icon = simpleIcons[iconKey];
  if (!icon) {
    throw new Error(`Unknown simple-icons key: ${iconKey}`);
  }

  return {
    path: icon.path,
    isStroke: false
  };
}
