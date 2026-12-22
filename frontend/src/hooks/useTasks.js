// hooks/useTasks.js - keeps the task list on screen equal to the one in the database.
// Every change waits for the server first, then updates local state with its answer.
import { useCallback, useEffect, useState } from 'react';
import { tasksApi } from '../api/client.js';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setTasks(await tasksApi.list());
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const addTask = async (form) => {
    const created = await tasksApi.create(form);
    setTasks((current) => [created, ...current]);
  };

  const updateTask = async (id, changes) => {
    const saved = await tasksApi.update(id, changes);
    setTasks((current) => current.map((task) => (task.id === id ? saved : task)));
  };

  const deleteTask = async (id) => {
    await tasksApi.remove(id); // throws unless the server confirms with 204
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  return { tasks, status, error, reload: load, addTask, updateTask, deleteTask };
}
