// components/TaskCard.jsx - one task: complete, edit and delete controls included
import { useState } from 'react';
import { useNotice } from '../context/NoticeContext.jsx';
import { dateParts, isOverdue } from '../utils/dates.js';
import TaskForm from './TaskForm.jsx';

export default function TaskCard({ task, onUpdate, onDelete }) {
  const notify = useNotice();
  const [mode, setMode] = useState('view'); // view | edit | confirm
  const [busy, setBusy] = useState(false);

  async function save(form) {
    await onUpdate(task.id, form); // a failure is shown inside the form
    setMode('view');
    notify('success', 'Changes saved');
  }

  async function toggle() {
    setBusy(true);
    try {
      await onUpdate(task.id, { isCompleted: !task.isCompleted });
    } catch (err) {
      notify('error', `Couldn't update "${task.title}". ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await onDelete(task.id);
      notify('success', 'Task deleted');
    } catch (err) {
      setBusy(false);
      setMode('view');
      notify('error', `Couldn't delete "${task.title}". ${err.message}`);
    }
  }

  if (mode === 'edit') {
    return (
      <li className="task-card is-editing">
        <TaskForm task={task} submitLabel="Save changes" busyLabel="Saving…" onSubmit={save} onCancel={() => setMode('view')} />
      </li>
    );
  }

  const due = task.dueDate && dateParts(task.dueDate);
  const overdue = isOverdue(task);

  return (
    <li className={`task-card${task.isCompleted ? ' is-done' : ''}${overdue ? ' is-overdue' : ''}`} aria-busy={busy}>
      <div className="date-leaf" aria-hidden="true">
        <span className="date-month">{due ? due.month : 'Any'}</span>
        <span className="date-day">{due ? due.day : '–'}</span>
      </div>

      <div className="task-body">
        <h3>{task.title}</h3>
        {task.description && <p className="task-description">{task.description}</p>}
        <p className="task-due">
          {due ? `${overdue ? 'Overdue: ' : 'Due '}${due.full}` : 'No due date'}
        </p>
      </div>

      <div className="task-actions">
        {mode === 'confirm' ? (
          <>
            <span className="confirm-text">Delete this task?</span>
            <button type="button" className="button-danger" onClick={remove} disabled={busy} autoFocus>
              {busy ? 'Deleting…' : 'Delete'}
            </button>
            <button type="button" onClick={() => setMode('view')} disabled={busy}>Keep</button>
          </>
        ) : (
          <>
            <label className="complete-toggle">
              <input type="checkbox" checked={task.isCompleted} onChange={toggle} disabled={busy} />
              {task.isCompleted ? 'Completed' : 'Mark complete'}
            </label>
            <button type="button" onClick={() => setMode('edit')} disabled={busy} aria-label={`Edit ${task.title}`}>Edit</button>
            <button type="button" onClick={() => setMode('confirm')} disabled={busy} aria-label={`Delete ${task.title}`}>Delete</button>
          </>
        )}
      </div>
    </li>
  );
}
