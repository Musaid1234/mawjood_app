import React, { useState } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { WebView } from 'react-native-webview';

interface BlogContentProps {
  content: string;
}

export const BlogContent: React.FC<BlogContentProps> = ({ content }) => {
  const [webViewHeight, setWebViewHeight] = useState(400);
  const { width } = useWindowDimensions();

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            font-size: 16px;
            line-height: 1.8;
            color: #4b5563;
            padding: 16px;
            background-color: #ffffff;
            width: 100%;
            overflow-x: hidden;
          }
          h1 {
            font-size: 2rem;
            font-weight: 700;
            color: #111827;
            margin-top: 2rem;
            margin-bottom: 1.5rem;
            line-height: 1.2;
          }
          h2 {
            font-size: 1.75rem;
            font-weight: 700;
            color: #111827;
            margin-top: 2rem;
            margin-bottom: 1rem;
            line-height: 1.3;
          }
          h3 {
            font-size: 1.5rem;
            font-weight: 600;
            color: #111827;
            margin-top: 2rem;
            margin-bottom: 1rem;
            line-height: 1.4;
          }
          p {
            color: #4b5563;
            line-height: 1.8;
            margin-bottom: 1.5rem;
          }
          a {
            color: #16a34a;
            text-decoration: underline;
          }
          ul, ol {
            margin-left: 1.5rem;
            margin-bottom: 1.5rem;
            color: #4b5563;
          }
          li {
            margin-bottom: 0.5rem;
          }
          blockquote {
            border-left: 4px solid #16a34a;
            padding-left: 1.5rem;
            color: #111827;
            font-style: italic;
            margin: 2rem 0;
            background: #f9fafb;
            padding-top: 1rem;
            padding-bottom: 1rem;
          }
          img {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
            margin: 1.5rem 0;
          }
          code {
            background-color: #f3f4f6;
            padding: 2px 6px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            font-size: 0.9em;
          }
          pre {
            background-color: #f3f4f6;
            padding: 1rem;
            border-radius: 8px;
            overflow-x: auto;
            margin: 1.5rem 0;
          }
          pre code {
            background-color: transparent;
            padding: 0;
          }
        </style>
      </head>
      <body>
        ${content}
      </body>
    </html>
  `;

  const injectedJavaScript = `
    (function() {
      function updateHeight() {
        const height = Math.max(
          document.body.scrollHeight,
          document.body.offsetHeight,
          document.documentElement.clientHeight,
          document.documentElement.scrollHeight,
          document.documentElement.offsetHeight
        );
        window.ReactNativeWebView.postMessage(JSON.stringify({ height: height }));
      }
      
      // Update height when content loads
      if (document.readyState === 'complete') {
        updateHeight();
      } else {
        window.addEventListener('load', updateHeight);
      }
      
      // Update height when images load
      const images = document.getElementsByTagName('img');
      let loadedImages = 0;
      const totalImages = images.length;
      
      if (totalImages === 0) {
        updateHeight();
      } else {
        Array.from(images).forEach((img) => {
          if (img.complete) {
            loadedImages++;
            if (loadedImages === totalImages) {
              setTimeout(updateHeight, 100);
            }
          } else {
            img.addEventListener('load', () => {
              loadedImages++;
              if (loadedImages === totalImages) {
                setTimeout(updateHeight, 100);
              }
            });
            img.addEventListener('error', () => {
              loadedImages++;
              if (loadedImages === totalImages) {
                setTimeout(updateHeight, 100);
              }
            });
          }
        });
      }
      
      // Use MutationObserver to detect content changes
      const observer = new MutationObserver(updateHeight);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true
      });
    })();
    true; // note: this is required, or you'll sometimes get silent failures
  `;

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.height && data.height > 0) {
        setWebViewHeight(data.height);
      }
    } catch (error) {
      console.error('Error parsing WebView message:', error);
    }
  };

  return (
    <View className="bg-white">
      <WebView
        source={{ html: htmlContent }}
        style={[styles.webview, { height: webViewHeight }]}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        injectedJavaScript={injectedJavaScript}
        onMessage={handleMessage}
        onLoadEnd={() => {
          // Trigger height calculation after load
          setTimeout(() => {
            // Height will be updated via onMessage
          }, 100);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  webview: {
    backgroundColor: 'transparent',
    width: '100%',
  },
});


