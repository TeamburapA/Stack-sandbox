import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { level1 } from '../levels/data/level1';

function open(hash: string) {
  window.location.hash = hash;
  return render(<App />);
}

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '#/';
});

test('first visit: start here → level 1, later levels and sandbox locked, English', () => {
  open('#/');
  expect(screen.getByRole('link', { name: /start here.*level 1/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /level 1:/i })).toBeInTheDocument();
  for (let id = 2; id <= 7; id++) expect(screen.queryByRole('link', { name: new RegExp(`level ${id}:`, 'i') })).toBeNull();
  expect(screen.queryByRole('link', { name: /sandbox/i })).toBeNull();
  expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
});

test('a locked level URL redirects home', () => {
  open('#/level/7');
  expect(screen.getByRole('link', { name: /start here/i })).toBeInTheDocument();
  expect(window.location.hash).toBe('#/');
});

test('an unknown level URL redirects home', () => {
  open('#/level/99');
  expect(window.location.hash).toBe('#/');
});

test('a locked sandbox URL redirects home', () => {
  open('#/sandbox');
  expect(window.location.hash).toBe('#/');
});

test('skip all lessons opens the sandbox and unlocks everything', async () => {
  open('#/');
  await userEvent.click(screen.getByRole('button', { name: /skip all lessons/i }));
  expect(window.location.hash).toBe('#/sandbox');
  expect(screen.getByRole('button', { name: /run/i })).toBeInTheDocument();
  await userEvent.click(within(screen.getByRole('navigation', { name: /main menu/i })).getByRole('link', { name: /home/i }));
  for (let id = 1; id <= 7; id++) expect(screen.getByRole('link', { name: new RegExp(`level ${id}:`, 'i') })).toBeInTheDocument();
  expect(within(screen.getByRole('main')).getByRole('link', { name: /sandbox/i })).toBeInTheDocument();
  expect(within(screen.getByRole('navigation', { name: /main menu/i })).getByRole('link', { name: /sandbox/i })).toBeInTheDocument();
});

test('skip this level opens the next level and marks it skipped', async () => {
  open('#/level/1');
  await userEvent.click(screen.getByRole('button', { name: /skip this level/i }));
  expect(window.location.hash).toBe('#/level/2');
  expect(screen.getByRole('heading', { name: /place an order/i })).toBeInTheDocument();
  window.location.hash = '#/';
  expect(await screen.findByRole('link', { name: /level 1:.*skipped/i })).toBeInTheDocument();
});

test('switching language keeps the player step', async () => {
  open('#/level/1');
  const next = () => userEvent.click(screen.getByRole('button', { name: /next/i }));
  await next();
  await next();
  expect(screen.getByText(level1.scenario.steps[2].explanation.en)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'TH' }));
  expect(screen.getByText(level1.scenario.steps[2].explanation.th)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'EN' }));
  expect(screen.getByText(level1.scenario.steps[2].explanation.en)).toBeInTheDocument();
});

test('finishing level 1 and its quiz marks it completed', async () => {
  open('#/level/1');
  for (let i = 0; i < level1.scenario.steps.length - 1; i++) {
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
  }
  for (const q of level1.quiz) {
    const quiz = screen.getByText(q.question.en).closest('section')!;
    await userEvent.click(within(quiz).getByRole('button', { name: q.choices[q.correctIndex].en }));
    await userEvent.click(within(quiz).getByRole('button', { name: /continue/i }));
  }
  expect(screen.getByRole('link', { name: /next level/i })).toBeInTheDocument();
  window.location.hash = '#/';
  expect(await screen.findByRole('link', { name: /level 1:.*completed/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /continue.*level 2/i })).toBeInTheDocument();
});

test('switching language keeps the board and simulation', async () => {
  localStorage.setItem('uws.progress.v1', JSON.stringify({ levels: {}, skippedAll: true }));
  const { container } = open('#/sandbox');
  await userEvent.click(screen.getByRole('button', { name: /load balancer/i }));
  expect(container.querySelectorAll('.react-flow__node')).toHaveLength(4);
  await userEvent.click(screen.getByRole('button', { name: /run/i }));
  await userEvent.click(screen.getByRole('button', { name: 'TH' }));
  expect(container.querySelectorAll('.react-flow__node')).toHaveLength(4);
  expect(screen.getByRole('button', { name: /หยุด/ })).toBeInTheDocument();
});

test('the theme toggle switches to dark and remembers it', async () => {
  open('#/');
  await userEvent.click(screen.getByRole('button', { name: /dark theme/i }));
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(localStorage.getItem('uws.theme')).toBe('dark');
  await userEvent.click(screen.getByRole('button', { name: /light theme/i }));
  expect(document.documentElement.dataset.theme).toBe('light');
});

test('the coach answers a suggested question and finds others by search', async () => {
  open('#/level/1');
  await userEvent.click(screen.getByRole('button', { name: /coach panel/i }));
  const coach = screen.getByRole('complementary', { name: /coach/i });
  await userEvent.click(within(coach).getByRole('button', { name: /why doesn’t the controller get the data itself/i }));
  expect(within(coach).getByText(/keeping jobs separate keeps code tidy/i)).toBeInTheDocument();
  await userEvent.type(within(coach).getByRole('searchbox'), 'sql');
  await userEvent.click(within(coach).getByRole('button', { name: /what is sql/i }));
  expect(within(coach).getByText(/the language used to ask a database/i)).toBeInTheDocument();
  await userEvent.click(within(coach).getByRole('button', { name: /close coach/i }));
  expect(screen.queryByRole('complementary', { name: /coach/i })).toBeNull();
});
