import { Platform, Share } from 'react-native';
import { showAlert } from './dialog';

export interface SharePayload {
  title?: string;
  message: string;
}

/**
 * Cross-platform share helper for NIU Connect.
 * Uses native Share sheet on iOS/Android, and Web Share API or clipboard copy on Web.
 */
export async function shareContent({ title, message }: SharePayload): Promise<void> {
  if (Platform.OS !== 'web') {
    try {
      await Share.share({ title, message });
    } catch {
      // User dismissed share sheet
    }
    return;
  }

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({ title: title || 'NIU Connect', text: message });
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(message);
      showAlert('Copied to Clipboard', 'Shareable NIU Connect link & summary copied.');
      return;
    }
  } catch {
    // Fall back to alert if user cancelled or clipboard blocked
  }

  showAlert(title || 'Share on NIU Connect', message);
}
