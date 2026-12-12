// Connects the student and trainer panels: assignments, submissions, reviews and announcements.
// Trainer data is read from the trainer store (read-only here); student work goes through sharedContent.
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { shared, useShared } from '../../services/sharedContent.js';
import { storage } from '../../services/storage.js';
import { seedAssignments, seedBatches, seedStudents } from '../../data/trainerMock.js';
import { todayIso } from '../assignments/assignments.jsx';
import { useSubmissions } from './useSubmissions.js';

const KIND = 'assignment';
const TRAINER_KEY = 'dm_trainer_store_v1';
const onStorage = (fn) => { window.addEventListener('storage', fn); return () => window.removeEventListener('storage', fn); };

/** What the trainer has published, limited to this student's batch. */
function useTrainerClass() {
  const { user } = useAuth();
  const raw = useSyncExternalStore(onStorage, () => localStorage.getItem(TRAINER_KEY));
  return useMemo(() => {
    let saved = {};
    try { saved = JSON.parse(raw) ?? {}; } catch { /* use the sample data */ }
    const students = saved.students ?? seedStudents;
    const me = students.find((s) => s.email === user.email);
    const batch = (saved.batches ?? seedBatches).find((b) => b.id === me?.batchId);
    return {
      assignments: saved.assignments ?? seedAssignments,
      // Newly registered students have no batch yet: their enrolled courses decide what they see.
      isForMe: (t, enrolled) => (me ? me.batchId === t.batchId : enrolled.includes(t.courseId)),
      announcements: (saved.announcements ?? []).filter((a) => a.to === 'All batches' || !batch || a.to === batch.name),
    };
  }, [raw, user.email]);
}

// `key` is unique per assignment; ids can be reused after a delete.
export const assignmentRef = (a) => `t${a.key ?? a.id}`;

/** Student side: assignments with the trainer's changes, the submission and the review merged in. */
export function useAssignments() {
  const { user } = useAuth();
  const st = useStudent();
  const sub = useSubmissions();
  const trainer = useTrainerClass();

  const assignments = useMemo(() => {
    const sampleIds = new Set(seedAssignments.map((a) => a.id));
    const isSample = (t) => !t.key && sampleIds.has(t.id);
    const own = st.assignments.map((a) => {
      const sample = seedAssignments.find((t) => t.id === a.id && t.title === a.title);
      if (!sample) return { ...a, ref: `s${a.id}`, localId: a.id };
      const t = trainer.assignments.find((x) => x.id === a.id && isSample(x));
      // Only fields the trainer really changed replace the student's copy.
      const edited = {};
      if (t) [['title', 'title'], ['due', 'due'], ['marks', 'maxMarks'], ['desc', 'brief']].forEach(([from, to]) => { if (t[from] !== sample[from]) edited[to] = t[from]; });
      return { ...a, ...edited, ref: `t${a.id}`, localId: a.id, trainerId: a.id, withdrawn: t?.status !== 'Published' };
    });
    const linked = new Set(own.map((a) => a.ref));
    const extra = trainer.assignments
      .filter((t) => !linked.has(assignmentRef(t)))
      .map((t) => ({
        id: assignmentRef(t), ref: assignmentRef(t), trainerId: t.id, title: t.title, courseId: t.courseId, due: t.due, maxMarks: t.marks, brief: t.desc,
        status: 'pending', withdrawn: t.status !== 'Published' || !trainer.isForMe(t, st.enrolled),
      }));
    return [...own, ...extra].map((a) => {
      const sent = sub.submissionOf(KIND, a.ref);
      if (!sent) return a;
      const review = sub.reviewOf(KIND, a.ref);
      const work = { answer: sent.answer, fileName: sent.file, submittedAt: sent.submitted };
      return review ? { ...a, ...work, status: 'graded', marks: review.score, maxMarks: sent.marks, feedback: review.feedback } : { ...a, ...work, status: 'submitted' };
    }).filter((a) => !a.withdrawn || a.status !== 'pending');
  }, [st.assignments, st.enrolled, trainer, sub]);

  const send = (a, { answer, fileName, submitted }) => sub.submit(KIND, a.ref, {
    title: a.title, brief: a.brief, courseId: a.courseId, due: a.due, marks: a.maxMarks, assignmentId: a.trainerId ?? null,
    studentEmail: user.email, answer: answer ?? '', file: fileName ?? '', submitted: submitted ?? todayIso(),
  });

  // Work submitted before the panels were connected is handed to the trainer once.
  useEffect(() => {
    assignments.filter((a) => a.status === 'submitted' && !sub.submissionOf(KIND, a.ref))
      .forEach((a) => send(a, { answer: a.answer, fileName: a.fileName, submitted: a.submittedAt }));
  }, [assignments]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (a, data) => {
    if (a.localId) st.submitAssignment(a.localId, data.answer, data.fileName);
    else st.track('assignmentsSubmitted', 15);
    send(a, data);
  };
  return { assignments, submit };
}

/** Trainer side: work from the student panel first, then the sample submissions. */
export function useTrainerSubmissions() {
  const { submissions: own, students, assignments, update } = useTrainer();
  const { inbox, reviews } = useShared();
  const submissions = useMemo(() => {
    const live = inbox.filter((x) => x.kind === KIND).map((x) => {
      const r = reviews[x.id];
      return {
        ...x, live: true, studentId: students.find((s) => s.email === x.studentEmail)?.id ?? null,
        assignmentId: assignments.find((a) => assignmentRef(a) === x.ref)?.id ?? null,
        status: r ? 'Reviewed' : 'Pending', score: r?.score, feedback: r?.feedback,
      };
    });
    const replaced = new Set(live.filter((x) => x.studentId && x.assignmentId).map((x) => `${x.studentId}:${x.assignmentId}`));
    const samples = own.filter((s) => !replaced.has(`${s.studentId}:${s.assignmentId}`)).map((s) => {
      const a = assignments.find((x) => x.id === s.assignmentId);
      return { ...s, title: a?.title, brief: a?.desc, due: a?.due, marks: a?.marks, studentName: students.find((x) => x.id === s.studentId)?.name };
    });
    return [...live, ...samples];
  }, [inbox, reviews, own, students, assignments]);
  const review = (s, { score, feedback }) => (s.live
    ? shared.review(s.id, { status: 'Reviewed', score, feedback })
    : update('submissions', s.id, { status: 'Reviewed', score, feedback }));
  return { submissions, review };
}

/** Student bell + dashboard: announcements for the batch and reviews of the student's work. */
export function useClassUpdates() {
  const { user } = useAuth();
  const { inbox, reviews } = useShared();
  const { announcements } = useTrainerClass();
  const key = `seen_updates_${user.id}`;
  const [seen, setSeen] = useState(() => storage.get(key, []));
  const links = { assignment: '/student/assignments', project: '/student/projects', challenge: '/student/challenges' };
  const updates = [
    ...inbox.filter((x) => x.id.startsWith(`${user.id}:`) && reviews[x.id]).map((x) => {
      const r = reviews[x.id];
      return { id: `r:${x.id}:${r.status}:${r.score}:${r.feedback}`, title: 'Feedback received', body: `${x.title}: ${r.score}/${x.marks ?? 100}`, link: links[x.kind] ?? '/student/ai-learning' };
    }),
    ...announcements.map((a) => ({ id: `a:${a.key ?? a.id}:${a.title}`, title: a.title, body: a.body, link: '/student/dashboard' })),
  ].filter((u) => !seen.includes(u.id));
  const dismiss = (id) => { const next = [...storage.get(key, []), id]; storage.set(key, next); setSeen(next); };
  return { updates, announcements, dismiss };
}
