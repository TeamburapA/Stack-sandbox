import { render, screen } from '@testing-library/react';
import { LanguageProvider, useT } from './LanguageContext';
import { ProgressProvider, useProgress } from '../progress/useProgress';

function Probe() {
  const t = useT();
  const { progress } = useProgress();
  return <p>{t({ en: 'Hi', th: 'สวัสดี' })} {Object.keys(progress.levels).length}</p>;
}

test('the app still renders when the browser blocks site storage', () => {
  const spy = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('blocked', 'SecurityError');
  });
  try {
    render(
      <LanguageProvider>
        <ProgressProvider>
          <Probe />
        </ProgressProvider>
      </LanguageProvider>,
    );
    expect(screen.getByText('Hi 0')).toBeInTheDocument();
  } finally {
    spy.mockRestore();
  }
});
