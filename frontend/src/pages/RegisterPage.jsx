import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function RegisterPage() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    department: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        full_name: form.full_name,
        email: form.email,
        department: form.department,
        phone: form.phone,
        password: form.password,
      });
      addToast('Account created successfully.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ maxWidth: '540px', margin: '1rem auto' }}>
      <div className="card">
        <div className="card-header">
          <h1 className="card-title" style={{ fontSize: '1.3rem' }}>
            Create a CampusCare Account
          </h1>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="reg-name" className="form-label">
              Full Name<span className="required-mark">*</span>
            </label>
            <input
              id="reg-name"
              name="full_name"
              type="text"
              className="form-control"
              value={form.full_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="reg-email" className="form-label">
              University Email<span className="required-mark">*</span>
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="form-control"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="reg-dept" className="form-label">
                Department / Faculty
              </label>
              <input
                id="reg-dept"
                name="department"
                type="text"
                className="form-control"
                placeholder="e.g., Mechanical Engineering"
                value={form.department}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="reg-phone" className="form-label">
                Phone Number
              </label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                className="form-control"
                value={form.phone}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="reg-password" className="form-label">
                Password<span className="required-mark">*</span>
              </label>
              <input
                id="reg-password"
                name="password"
                type="password"
                minLength={6}
                className="form-control"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="reg-confirm" className="form-label">
                Confirm Password<span className="required-mark">*</span>
              </label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type="password"
                minLength={6}
                className="form-control"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Register Account'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', marginBottom: 0, fontSize: '0.9rem' }}>
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
