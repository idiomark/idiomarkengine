import React, { useState, useEffect } from 'react';
import { CopyCodeButton } from './CopyCodeButton';

function ThemeCodeBlock({ children, language, title }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      // Find the code element
      const preElement = document.querySelector(`pre[class*="language-${language}"]`);
      if (preElement) {
        const text = preElement.textContent || '';
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="theme-code-block">
      {title && <div className="code-header">{title}</div>}
      <pre className={copied ? 'code-block-copied' : ''}>
        <code>{children}</code>
      </pre>
      <CopyCodeButton onClick={handleCopy} copied={copied} />
    </div>
  );
}

export { ThemeCodeBlock };
