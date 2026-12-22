// components/TaskForm.jsx - used for both adding a task and editing one in place
import { useId, useRef, useState } from 'react';
import { toInputDate } from '../utils/dates.js';

const TITLE_LIMIT = 100;

export default function TaskForm({ task, submitLabel, busyLabel, onSubmit, onCancel }) {
  const id = useId();
  const titleRef = useRef(null);
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [dueDate, setDueDate] = useState(toInputDate(task?.dueDate));
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) {
      setErrors(['Give the task a title.']);
      titleRef.current.focus();
      return;
    }

    setErrors([]);
    setBusy(true);
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), dueDate: dueDate || null });
      if (!task) {
        setTitle('');
        setDescription('');
        setDueDate('');
        titleRef.current?.focus();
      }
    } catch (err) {
      setErrors(err.details?.length ? err.details : [err.message]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor={`${id}-title`}>Title</label>
      <input
        id={`${id}-title`}
        ref={titleRef}
        value={title}
        maxLength={TITLE_LIMIT}
        required
        autoFocus={Boolean(task)}
        aria-invalid={errors.length > 0}
        aria-describedby={errors.length ? `${id}-errors` : undefined}
        onChange={(e) => setTitle(e.target.value)}
      />

      <label htmlFor={`${id}-description`}>Description <span className="optional">optional</span></label>
      <textarea
        id={`${id}-description`}
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <label htmlFor={`${id}-due`}>Due date <span className="optional">optional</span></label>
      <input id={`${id}-due`} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />

      {errors.length > 0 && (
        <ul className="form-errors" id={`${id}-errors`} role="alert">
          {errors.map((message) => <li key={message}>{message}</li>)}
        </ul>
      )}

      <div className="form-actions">
        <button type="submit" className="button-primary" disabled={busy}>{busy ? busyLabel : submitLabel}</button>
        {onCancel && <button type="button" onClick={onCancel} disabled={busy}>Cancel</button>}
      </div>
    </form>
  );
}
