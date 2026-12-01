import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../i18n/LanguageContext';
import { Quiz } from './Quiz';
import type { QuizQuestion } from '../levels/types';

const questions: QuizQuestion[] = [
  {
    question: { en: 'Who talks to the database?', th: 'ใครคุยกับฐานข้อมูล?' },
    choices: [
      { en: 'View', th: 'View' },
      { en: 'Model', th: 'Model' },
    ],
    correctIndex: 1,
    explanation: { en: 'The Model fetches data.', th: 'Model เป็นคนดึงข้อมูล' },
  },
  {
    question: { en: 'Second question?', th: 'คำถามที่สอง?' },
    choices: [
      { en: 'Yes', th: 'ใช่' },
      { en: 'No', th: 'ไม่' },
    ],
    correctIndex: 0,
    explanation: { en: 'Because.', th: 'เพราะว่า' },
  },
];

beforeEach(() => localStorage.clear());

test('wrong answer shows the explanation and still lets you continue', async () => {
  const onDone = vi.fn();
  render(
    <LanguageProvider storage={localStorage}>
      <Quiz questions={questions} onDone={onDone} />
    </LanguageProvider>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'View' }));
  expect(screen.getByText('The Model fetches data.')).toBeInTheDocument();
  expect(screen.getByText(/not quite/i)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /continue/i }));
  expect(screen.getByText('Second question?')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Yes' }));
  expect(screen.getByText(/correct/i)).toBeInTheDocument();
  expect(onDone).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: /continue/i }));
  expect(onDone).toHaveBeenCalledTimes(1);
});
