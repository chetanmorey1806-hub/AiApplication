import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { studentCourses, seedCompleted, seedAssignments, notificationsSeed } from '../data/studentData.js';
import { storage } from '../services/storage.js';
import { useAuth } from './AuthContext.jsx';
import { seedProjects } from '../modules/projects/projects.jsx';

// Student state persisted in localStorage, one record per student account. Replace each action with an API call once the backend exists.
const KEY = 'student_v1';
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); // local date
const today = () => iso(new Date());

const initialState = () => ({
  enrolled: studentCourses.filter((c) => c.enrolled).map((c) => c.id),
  completed: seedCompleted(),
  notes: {},
  bookmarks: [],
  assignments: seedAssignments,
  labHistory: [],
  topicsDone: [], // AI / analytics topic ids marked complete
  practice: {}, // topicId -> { score, total, at }
  exercisesDone: [],
  excelTasksDone: [],
  mastery: {}, // topicId -> { c: correct answers, n: answers } – drives weak-topic detection
  counters: {}, // e.g. { promptsSaved: 3 } – drives XP and badges
  topicWork: {}, // topicId -> { exercise: { text, checks, done }, assignment: { text, at } }
  quizAttempts: [], // { quizId, title, score, total, at }
  projects: seedProjects,
  notifications: notificationsSeed,
  activeDays: [], // ISO dates with learning activity
  minutesByDay: {},
  prefs: { theme: 'dark', language: 'en', dailyGoalMinutes: 120, emailNotifications: true, pushNotifications: true, weeklyReport: true },
  profile: { phone: '+91 98765 43210', education: 'B.Sc. Computer Science', college: 'Pune University', city: 'Pune', bio: 'Aspiring data analyst learning AI.', github: '', linkedin: '' },
});

function seedStreak(state) {
  // Pretend the student learned on the previous 11 days so the streak widget is meaningful.
  if (state.activeDays.length) return state;
  const days = [];
  for (let i = 1; i <= 11; i++) days.push(iso(new Date(Date.now() - i * 864e5)));
  return { ...state, activeDays: days, minutesByDay: { [today()]: 80 } };
}

// Only the demo student starts with sample progress. A registered student starts from zero.
function firstState(user) {
  const s = initialState();
  if (user.id === 1) return seedStreak(s);
  return {
    ...s, enrolled: [], completed: [],
    assignments: s.assignments.map(({ id, title, courseId, maxMarks, brief }, i) => ({ id, title, courseId, maxMarks, brief, status: 'pending', due: iso(new Date(Date.now() + (i + 1) * 7 * 864e5)) })),
    projects: s.projects.map((p) => ({ ...p, status: 'Not Started', score: null, github: '', feedback: '', notes: '', submittedAt: null })),
    notifications: [{ id: 1, title: 'Welcome to DataMind AI', body: 'Take the skill assessment to find your starting point', link: '/student/skills' }],
    prefs: { ...s.prefs, language: user.language || 'en' },
    profile: { phone: user.phone || '', education: '', college: '', city: '', bio: '', github: '', linkedin: '' },
  };
}

const Ctx = createContext(null);

export function StudentStoreProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState(() => {
    const saved = storage.get(KEY);
    if (saved) return { ...initialState(), ...saved, prefs: { ...initialState().prefs, ...saved.prefs }, profile: { ...initialState().profile, ...saved.profile } };
    return firstState(user);
  });

  useEffect(() => { storage.set(KEY, state); }, [state]);

  const logActivity = useCallback((s, minutes) => {
    const d = today();
    return {
      ...s,
      activeDays: s.activeDays.includes(d) ? s.activeDays : [...s.activeDays, d],
      minutesByDay: { ...s.minutesByDay, [d]: (s.minutesByDay[d] || 0) + minutes },
    };
  }, []);

  const actions = useMemo(() => ({
    enroll: (courseId) => setState((s) => (s.enrolled.includes(courseId) ? s : { ...s, enrolled: [...s.enrolled, courseId] })),
    toggleLesson: (lesson) => setState((s) => {
      if (s.completed.includes(lesson.id)) return { ...s, completed: s.completed.filter((x) => x !== lesson.id) };
      return logActivity({ ...s, completed: [...s.completed, lesson.id] }, lesson.minutes || 10);
    }),
    saveNote: (lessonId, text) => setState((s) => ({ ...s, notes: { ...s.notes, [lessonId]: text } })),
    toggleBookmark: (lessonId) => setState((s) => ({ ...s, bookmarks: s.bookmarks.includes(lessonId) ? s.bookmarks.filter((x) => x !== lessonId) : [...s.bookmarks, lessonId] })),
    submitAssignment: (id, answer, fileName) => setState((s) => logActivity({
      ...s, assignments: s.assignments.map((a) => (a.id === id ? { ...a, status: 'submitted', answer, fileName, submittedAt: today() } : a)),
    }, 15)),
    addLabRun: (run) => setState((s) => logActivity({ ...s, labHistory: [{ ...run, at: new Date().toISOString() }, ...s.labHistory].slice(0, 50) }, 2)),
    completeTopic: (id, minutes = 20) => setState((s) => (s.topicsDone.includes(id) ? s : logActivity({ ...s, topicsDone: [...s.topicsDone, id] }, minutes))),
    resetTopic: (id) => setState((s) => ({ ...s, topicsDone: s.topicsDone.filter((x) => x !== id) })),
    /** answers: [{ topicId, ok }] from any quiz, challenge or assessment */
    recordAnswers: (answers) => setState((s) => {
      const mastery = { ...s.mastery };
      answers.forEach(({ topicId, ok }) => {
        if (!topicId) return;
        const m = mastery[topicId] || { c: 0, n: 0 };
        mastery[topicId] = { c: m.c + (ok ? 1 : 0), n: m.n + 1 };
      });
      return { ...s, mastery };
    }),
    track: (counter, minutes = 0, by = 1) => setState((s) => {
      const next = { ...s, counters: { ...s.counters, [counter]: (s.counters[counter] || 0) + by } };
      return minutes ? logActivity(next, minutes) : next;
    }),
    saveTopicWork: (topicId, part, value, minutes = 0) => setState((s) => {
      const next = { ...s, topicWork: { ...s.topicWork, [topicId]: { ...s.topicWork[topicId], [part]: value } } };
      return minutes ? logActivity(next, minutes) : next;
    }),
    savePractice: (topicId, score, total) => setState((s) => logActivity({ ...s,
      mastery: { ...s.mastery, [topicId]: { c: (s.mastery[topicId]?.c || 0) + score, n: (s.mastery[topicId]?.n || 0) + total } },
      practice: { ...s.practice, [topicId]: { score, total, at: new Date().toISOString() } } }, 5)),
    toggleExercise: (id) => setState((s) => (s.exercisesDone.includes(id)
      ? { ...s, exercisesDone: s.exercisesDone.filter((x) => x !== id) }
      : logActivity({ ...s, exercisesDone: [...s.exercisesDone, id] }, 10))),
    completeExcelTask: (id) => setState((s) => (s.excelTasksDone.includes(id) ? s : logActivity({ ...s, excelTasksDone: [...s.excelTasksDone, id] }, 5))),
    recordQuiz: (attempt) => setState((s) => logActivity({ ...s, quizAttempts: [{ ...attempt, at: new Date().toISOString() }, ...s.quizAttempts].slice(0, 100) }, 10)),
    submitProject: (id, { github, notes, fileNames }) => setState((s) => logActivity({
      ...s, projects: s.projects.map((p) => (p.id === id ? { ...p, status: 'Submitted', github, notes, fileNames, submittedAt: today() } : p)),
    }, 20)),
    dismissNotification: (id) => setState((s) => ({ ...s, notifications: s.notifications.filter((n) => n.id !== id) })),
    setPrefs: (patch) => setState((s) => ({ ...s, prefs: { ...s.prefs, ...patch } })),
    setProfile: (patch) => setState((s) => ({ ...s, profile: { ...s.profile, ...patch } })),
    resetAll: () => setState(firstState(user)),
  }), [logActivity, user]);

  const derived = useMemo(() => {
    const done = new Set(state.completed);
    const progressOf = (course) => {
      const ls = course.modules.flatMap((m) => m.lessons);
      return Math.round((ls.filter((l) => done.has(l.id)).length / ls.length) * 100);
    };
    const nextLessonOf = (course) => course.modules.flatMap((m) => m.lessons).find((l) => !done.has(l.id)) || course.modules[0].lessons[0];

    // Streak = consecutive days with activity ending today or yesterday.
    const set = new Set(state.activeDays);
    let streak = 0;
    const cursor = new Date();
    if (!set.has(today())) cursor.setDate(cursor.getDate() - 1);
    while (set.has(iso(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }

    const week = [];
    const now = new Date();
    const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    for (let i = 0; i < 7; i++) { const d = new Date(monday); d.setDate(monday.getDate() + i); week.push(iso(d)); }

    return {
      isDone: (id) => done.has(id),
      assignments: state.assignments.filter((a) => user.id === 1 || state.enrolled.includes(a.courseId)),
      isEnrolled: (id) => state.enrolled.includes(id),
      progressOf, nextLessonOf, streak,
      weekDays: week.map((d) => ({ date: d, active: set.has(d) })),
      todayMinutes: state.minutesByDay[today()] || 0,
    };
  }, [state, user]);

  return <Ctx.Provider value={{ ...state, ...actions, ...derived }}>{children}</Ctx.Provider>;
}

export const useStudent = () => useContext(Ctx);
