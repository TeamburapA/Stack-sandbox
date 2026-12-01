import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider, useT } from './LanguageContext';
import { LanguageToggle } from './LanguageToggle';

function Hello({ vars }: { vars?: boolean }) {
  const t = useT();
  return (
    <p>
      {vars ? t({ en: '{n} req/s', th: '{n} คำขอ/วินาที' }, { n: 5 }) : t({ en: 'Hi', th: 'สวัสดี' })}
    </p>
  );
}

function setup(storage: Storage, vars = false) {
  return render(
    <LanguageProvider storage={storage}>
      <LanguageToggle />
      <Hello vars={vars} />
    </LanguageProvider>,
  );
}

beforeEach(() => localStorage.clear());

test('defaults to English when storage is empty', () => {
  setup(localStorage);
  expect(screen.getByText('Hi')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
});

test('toggle switches to Thai and persists', async () => {
  setup(localStorage);
  await userEvent.click(screen.getByRole('button', { name: 'TH' }));
  expect(screen.getByText('สวัสดี')).toBeInTheDocument();
  expect(localStorage.getItem('uws.lang')).toBe('th');
});

test('reads saved language', () => {
  localStorage.setItem('uws.lang', 'th');
  setup(localStorage);
  expect(screen.getByText('สวัสดี')).toBeInTheDocument();
});

test('ignores unknown stored value', () => {
  localStorage.setItem('uws.lang', 'fr');
  setup(localStorage);
  expect(screen.getByText('Hi')).toBeInTheDocument();
});

test('interpolates vars', () => {
  setup(localStorage, true);
  expect(screen.getByText('5 req/s')).toBeInTheDocument();
});
