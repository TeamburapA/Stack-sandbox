import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../i18n/LanguageContext';
import { LanguageToggle } from '../i18n/LanguageToggle';
import { MvcPlayer } from './MvcPlayer';
import { createPlayer } from './player';
import type { MvcScenario } from './types';

const scenario: MvcScenario = {
  request: 'GET /products/{id}',
  code: [
    { code: 'app.get("/products/:id", show)', comment: { en: 'route', th: 'เส้นทาง' } },
    { code: 'const p = Product.findById(id)' },
  ],
  steps: [
    { id: 's1', at: 'browser', envelope: { en: 'GET /products/{id}', th: 'GET /products/{id}' }, explanation: { en: 'Step one', th: 'ขั้นหนึ่ง' }, codeLines: [] },
    { id: 's2', at: 'controller', envelope: { en: 'id', th: 'id' }, explanation: { en: 'Step two', th: 'ขั้นสอง' }, codeLines: [0] },
    { id: 's3', at: 'model', envelope: { en: 'query', th: 'query' }, explanation: { en: 'Step three', th: 'ขั้นสาม' }, codeLines: [1] },
    { id: 'found', at: 'view', envelope: { en: 'T-shirt', th: 'เสื้อยืด' }, explanation: { en: 'Found it', th: 'เจอแล้ว' }, codeLines: [], end: true },
    { id: 'missing', at: 'view', envelope: { en: '404', th: '404' }, explanation: { en: 'Not found', th: 'ไม่เจอ' }, codeLines: [], end: true },
  ],
  branch: { afterStep: 's3', prompt: { en: 'Which product id?', th: 'รหัสสินค้าอะไร?' }, validIds: [1, 2, 3, 4, 5], foundStep: 'found', notFoundStep: 'missing' },
};

function Harness() {
  const [state, setState] = useState(() => createPlayer(scenario));
  return (
    <LanguageProvider storage={localStorage}>
      <LanguageToggle />
      <MvcPlayer scenario={scenario} state={state} onChange={setState} />
    </LanguageProvider>
  );
}

beforeEach(() => localStorage.clear());

const next = () => userEvent.click(screen.getByRole('button', { name: /next/i }));

test('shows the first explanation', () => {
  render(<Harness />);
  expect(screen.getByText('Step one')).toBeInTheDocument();
});

test('next and back move between steps', async () => {
  render(<Harness />);
  await next();
  expect(screen.getByText('Step two')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /back/i }));
  expect(screen.getByText('Step one')).toBeInTheDocument();
});

test('code is shown by default, highlights the current line and can be hidden', async () => {
  render(<Harness />);
  await next();
  const line = screen.getByText('app.get("/products/:id", show)').closest('[data-line]')!;
  expect(line).toHaveAttribute('data-active', 'true');
  expect(screen.getByText(/route/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /hide code/i }));
  expect(screen.queryByText('app.get("/products/:id", show)')).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: /show code/i }));
  expect(screen.getByText('app.get("/products/:id", show)')).toBeInTheDocument();
});

test('branch input picks the found or not-found path', async () => {
  render(<Harness />);
  await next();
  await next();
  await next();
  await userEvent.type(screen.getByLabelText('Which product id?'), '999');
  await userEvent.click(screen.getByRole('button', { name: /go/i }));
  expect(screen.getByText('Not found')).toBeInTheDocument();
});

test('switching language keeps the current step', async () => {
  render(<Harness />);
  await next();
  await next();
  await userEvent.click(screen.getByRole('button', { name: 'TH' }));
  expect(screen.getByText('ขั้นสาม')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'EN' }));
  expect(screen.getByText('Step three')).toBeInTheDocument();
});
