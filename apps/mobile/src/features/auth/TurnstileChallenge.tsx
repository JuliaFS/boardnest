import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { mobileEnvironment } from '@/lib/environment';
import { theme } from '@/theme';

import { createTurnstileHtml } from './turnstile-html';

type TurnstileChallengeProps = {
  onToken: (token: string | null) => void;
};

export function TurnstileChallenge({ onToken }: TurnstileChallengeProps) {
  const html = useMemo(
    () => createTurnstileHtml(mobileEnvironment.turnstileSiteKey),
    [],
  );

  if (!mobileEnvironment.turnstileSiteKey) {
    return (
      <Text style={styles.configurationWarning}>
        CAPTCHA is disabled locally. Configure EXPO_PUBLIC_TURNSTILE_SITE_KEY
        when CAPTCHA protection is enabled in Supabase.
      </Text>
    );
  }

  function handleMessage(event: WebViewMessageEvent) {
    const message: unknown = event.nativeEvent.data;
    if (typeof message !== 'string') return;

    try {
      const payload: unknown = JSON.parse(message);
      if (!isTurnstileMessage(payload)) return;
      onToken(
        payload.type === 'success' && typeof payload.token === 'string'
          ? payload.token
          : null,
      );
    } catch {
      onToken(null);
    }
  }

  return (
    <View accessibilityLabel="Security verification" style={styles.frame}>
      <WebView
        javaScriptEnabled
        onMessage={handleMessage}
        originWhitelist={['https://*']}
        source={{ baseUrl: mobileEnvironment.webUrl, html }}
        style={styles.webView}
      />
    </View>
  );
}

function isTurnstileMessage(
  value: unknown,
): value is { token?: string; type: 'error' | 'expired' | 'success' } {
  if (typeof value !== 'object' || value === null || !('type' in value)) {
    return false;
  }
  const type = value.type;
  return type === 'success' || type === 'expired' || type === 'error';
}

const styles = StyleSheet.create({
  configurationWarning: {
    color: theme.colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  frame: {
    height: 84,
    overflow: 'hidden',
    borderRadius: theme.radius.md,
    borderColor: theme.colors.border,
    borderWidth: 1,
  },
  webView: {
    backgroundColor: theme.colors.surface,
  },
});
