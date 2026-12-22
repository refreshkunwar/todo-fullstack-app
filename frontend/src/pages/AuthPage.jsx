// pages/AuthPage.jsx - the login and signup screens
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const COPY = {
  login: { title: 'Log in', busy: 'Logging in…', prompt: 'New here?', link: 'Create an account', to: '/signup' },
  signup: { title: 'Create account', busy: 'Creating account…', prompt: 'Already have an account?', link: 'Log in', to: '/login' },
};

export default function AuthPage({ mode }) {
  const auth = useAuth();
  const isSignup = mode === 'signup';
  const copy = COPY[mode];
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  function validate() {
    const found = [];
    if (isSignup && !form.name.trim()) found.push('Name is required');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.push('Enter a valid email address');
    if (isSignup && form.password.length < 8) found.push('Password must be at least 8 characters');
    if (!isSignup && !form.password) found.push('Enter your password');
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (found.length) return;

    setBusy(true);
    try {
      const { name, email, password } = form;
      await (isSignup ? auth.signup({ name, email, password }) : auth.login({ email, password }));
      // GuestRoute now sees a user and opens the dashboard
    } catch (err) {
      setErrors(err.details?.length ? err.details : [err.message]);
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <p className="brand"><img src="/icon.svg" alt="" width="28" height="28" /> To-Do Planner</p>
        <h1>{copy.title}</h1>

        <form onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <>
              <label htmlFor="name">Name</label>
              <input id="name" name="name" autoComplete="name" maxLength={60} value={form.name} onChange={change} />
            </>
          )}
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={change} />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            aria-describedby={isSignup ? 'password-hint' : undefined}
            value={form.password}
            onChange={change}
          />
          {isSignup && <p className="hint" id="password-hint">At least 8 characters</p>}

          {errors.length > 0 && (
            <ul className="form-errors" role="alert">
              {errors.map((message) => <li key={message}>{message}</li>)}
            </ul>
          )}

          <button type="submit" className="button-primary" disabled={busy}>{busy ? copy.busy : copy.title}</button>
        </form>

        <p className="auth-switch">{copy.prompt} <Link to={copy.to}>{copy.link}</Link></p>
      </div>
    </main>
  );
}
