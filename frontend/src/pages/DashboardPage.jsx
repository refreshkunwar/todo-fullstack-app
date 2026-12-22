// pages/DashboardPage.jsx - the protected page: add form, filters and the task grid
import { useState } from 'react';
import { TaskGridSkeleton } from '../components/Skeletons.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotice } from '../context/NoticeContext.jsx';
import { useTasks } from '../hooks/useTasks.js';

const FILTERS = [
  { key: 'all', label: 'All', match: () => true, empty: 'No tasks yet. Add your first one with the form.' },
  { key: 'open', label: 'To do', match: (task) => !task.isCompleted, empty: 'Nothing left to do.' },
  { key: 'done', label: 'Completed', match: (task) => task.isCompleted, empty: 'No completed tasks yet.' },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const notify = useNotice();
  const { tasks, status, error, reload, addTask, updateTask, deleteTask } = useTasks();
  const [filterKey, setFilterKey] = useState('all');

  const filter = FILTERS.find((item) => item.key === filterKey);
  const visible = tasks.filter(filter.match);

  async function handleAdd(form) {
    await addTask(form);
    setFilterKey((key) => (key === 'done' ? 'all' : key)); // keep the new task in view
    notify('success', 'Task added');
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (err) {
      notify('error', `Couldn't log out. ${err.message}`);
    }
  }

  return (
    <>
      <header className="site-header">
        <p className="brand"><img src="/icon.svg" alt="" width="28" height="28" /> To-Do Planner</p>
        <div className="account">
          <span>{user.name}</span>
          <button type="button" onClick={handleLogout}>Log out</button>
        </div>
      </header>

      <div className="dashboard">
        <section className="add-panel" aria-labelledby="add-heading">
          <h2 id="add-heading">Add a task</h2>
          <TaskForm submitLabel="Add task" busyLabel="Adding…" onSubmit={handleAdd} />
        </section>

        <main>
          <div className="grid-header">
            <h1>Your tasks</h1>
            <div className="filters" role="group" aria-label="Filter tasks">
              {FILTERS.map(({ key, label, match }) => (
                <button key={key} type="button" aria-pressed={key === filterKey} onClick={() => setFilterKey(key)}>
                  {label}{status === 'ready' && ` ${tasks.filter(match).length}`}
                </button>
              ))}
            </div>
          </div>

          {status === 'loading' && <TaskGridSkeleton />}
          {status === 'error' && (
            <div className="empty-state" role="alert">
              <p>Your tasks couldn't be loaded. {error}</p>
              <button type="button" className="button-primary" onClick={reload}>Try again</button>
            </div>
          )}
          {status === 'ready' && visible.length === 0 && <p className="empty-state">{filter.empty}</p>}
          {status === 'ready' && visible.length > 0 && (
            <ul className="task-grid">
              {visible.map((task) => (
                <TaskCard key={task.id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
              ))}
            </ul>
          )}
        </main>
      </div>
    </>
  );
}
