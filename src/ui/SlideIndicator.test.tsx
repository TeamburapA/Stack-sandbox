import { render } from '@testing-library/react';
import { SlideIndicator } from './SlideIndicator';

// No StrictMode here on purpose: production runs each effect once, and the
// indicator must still appear on the very first render.
test('shows the highlight on first render', () => {
  const { container } = render(
    <div className="seg">
      <SlideIndicator selector='[aria-pressed="true"]' activeKey="en" className="seg-ind" />
      <button type="button" aria-pressed>
        EN
      </button>
      <button type="button" aria-pressed={false}>
        TH
      </button>
    </div>,
  );
  const ind = container.querySelector('.slide-ind');
  expect(ind).not.toBeNull();
  expect(ind).toHaveAttribute('data-ready', 'true');
});

test('hides the highlight when nothing is active', () => {
  const { container } = render(
    <div className="seg">
      <SlideIndicator selector='[aria-pressed="true"]' activeKey="none" className="seg-ind" />
      <button type="button" aria-pressed={false}>
        EN
      </button>
    </div>,
  );
  expect(container.querySelector('.slide-ind')).toHaveAttribute('data-ready', 'false');
});
