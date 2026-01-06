import fs from 'fs';
import path from 'path';

const QUESTIONS_FILE = path.join(process.cwd(), 'backend', 'questions.json');

const TECH_ITEMS = [
  'HTML',
  'CSS',
  'JavaScript',
  'React',
  'Java',
  'Python',
  'OOPs',
  'DSA'
];

const LEVELS = ['easy', 'medium', 'hard'];
const TARGET_PER_LEVEL = 20;

function loadQuestions() {
  if (!fs.existsSync(QUESTIONS_FILE)) return [];
  const raw = fs.readFileSync(QUESTIONS_FILE, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to parse questions.json:', err.message);
    process.exit(1);
  }
}

function saveQuestions(list) {
  fs.writeFileSync(QUESTIONS_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function countByTechLevel(list) {
  const counts = {};
  for (const tech of TECH_ITEMS) {
    counts[tech] = { easy: 0, medium: 0, hard: 0 };
  }
  for (const q of list) {
    const t = q.technology;
    const l = (q.level || '').toLowerCase();
    if (counts[t] && counts[t][l] !== undefined) counts[t][l]++;
  }
  return counts;
}

function generateQuestion(tech, level, idx) {
  return {
    technology: tech,
    level,
    question: `${tech} ${level} question #${idx}`,
    options: [
      'Option A',
      'Option B',
      'Option C',
      'Option D'
    ],
    correctIndex: 0,
    tags: [level, tech.toLowerCase()]
  };
}

function main() {
  const list = loadQuestions();
  const counts = countByTechLevel(list);

  let totalAdded = 0;

  for (const tech of TECH_ITEMS) {
    for (const level of LEVELS) {
      const have = counts[tech][level];
      const need = Math.max(0, TARGET_PER_LEVEL - have);
      if (need <= 0) continue;
      const startIdx = have + 1;
      for (let i = 0; i < need; i++) {
        const q = generateQuestion(tech, level, startIdx + i);
        list.push(q);
        totalAdded++;
      }
      counts[tech][level] += need;
    }
  }

  if (totalAdded > 0) {
    saveQuestions(list);
    console.log(`Added ${totalAdded} generated questions to ${QUESTIONS_FILE}`);
  } else {
    console.log('No questions needed; all technologies already have', TARGET_PER_LEVEL, 'questions per level.');
  }

  console.log('New counts per technology/level:');
  console.log(JSON.stringify(counts, null, 2));
}

main();
