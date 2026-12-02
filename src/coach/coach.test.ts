import { ALL_TOPICS, coachTopic, GENERAL } from './data';
import { boldParts, questionsFor, searchQuestions } from './search';

test('every topic has an intro and at least three questions, all bilingual', () => {
  for (const topic of ALL_TOPICS) {
    const data = coachTopic(topic);
    expect(data.intro.length).toBeGreaterThan(0);
    expect(data.questions.length).toBeGreaterThanOrEqual(3);
    for (const qa of [...data.questions, ...GENERAL]) {
      expect(qa.q.en && qa.q.th).toBeTruthy();
      expect(qa.a.length).toBeGreaterThan(0);
      for (const p of qa.a) expect(p.en && p.th).toBeTruthy();
    }
  }
});

test('question ids are unique within each page', () => {
  for (const topic of ALL_TOPICS) {
    const ids = questionsFor(topic).map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  }
});

test('general questions are not repeated when a page already asks the same thing', () => {
  const texts = questionsFor('level6').map((q) => q.q.en);
  expect(texts.filter((t) => t === 'What does a Cache do?')).toHaveLength(1);
});

test('search matches question and answer text in either language', () => {
  expect(searchQuestions('level6', 'bottleneck', 'en')[0].id).toBe('l6-bottleneck');
  expect(searchQuestions('level6', 'คอขวด', 'th').map((q) => q.id)).toContain('l6-bottleneck');
  expect(searchQuestions('home', 'storeroom', 'en').map((q) => q.id)).toContain('g-database');
  expect(searchQuestions('home', '   ', 'en')).toEqual([]);
  expect(searchQuestions('home', 'zzzz', 'en')).toEqual([]);
});

test('bold markers split into parts', () => {
  expect(boldParts('**Hi** there')).toEqual([
    { text: 'Hi', bold: true },
    { text: ' there', bold: false },
  ]);
});
