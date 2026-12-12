// Student work that goes to a trainer, and the review that comes back.
import { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { shared, useShared } from '../../services/sharedContent.js';

export function useSubmissions() {
  const { user } = useAuth();
  const { reviews, inbox } = useShared();
  const key = (kind, ref) => `${user.id}:${kind}:${ref}`;
  return {
    reviewOf: (kind, ref) => reviews[key(kind, ref)] ?? null,
    submissionOf: (kind, ref) => inbox.find((x) => x.id === key(kind, ref)) ?? null,
    submit: (kind, ref, data) => shared.submitWork({ ...data, id: key(kind, ref), kind, ref, studentName: user.name }),
  };
}

/** Projects with the trainer's decision merged in. */
export function useProjects() {
  const st = useStudent();
  const sub = useSubmissions();
  const projects = useMemo(() => st.projects.map((p) => {
    const r = sub.reviewOf('project', p.id);
    if (!r) return p;
    return { ...p, status: r.status === 'Approved' ? 'Completed' : 'Changes Requested', score: r.score, feedback: r.feedback, rubric: r.rubric };
  }), [st.projects, sub]);
  const submit = (project, data) => {
    st.submitProject(project.id, data);
    sub.submit('project', project.id, { title: project.title, tools: project.tools, github: data.github, notes: data.notes });
  };
  return { projects, submit };
}
