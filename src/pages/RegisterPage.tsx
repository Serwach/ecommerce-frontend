import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Hasła nie są identyczne');
      return;
    }
    setLoading(true);
    try {
      const customer = await api.register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone || undefined,
        password: form.password,
      });
      login(customer);
      navigate('/products');
    } catch (err: any) {
      setError(err.message ?? 'Błąd rejestracji');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>Rejestracja</h1>
        <form onSubmit={handleSubmit}>
          <div className="field-row">
            <div className="field">
              <label>Imię</label>
              <input
                type="text"
                value={form.firstName}
                onChange={set('firstName')}
                required
              />
            </div>
            <div className="field">
              <label>Nazwisko</label>
              <input
                type="text"
                value={form.lastName}
                onChange={set('lastName')}
                required
              />
            </div>
          </div>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              required
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label>Telefon (opcjonalnie)</label>
            <input
              type="tel"
              value={form.phone}
              onChange={set('phone')}
            />
          </div>
          <div className="field">
            <label>Hasło</label>
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              required
              autoComplete="new-password"
            />
          </div>
          <div className="field">
            <label>Potwierdź hasło</label>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={set('confirmPassword')}
              required
              autoComplete="new-password"
            />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? 'Rejestrowanie...' : 'Zarejestruj się'}
          </button>
        </form>
        <p className="switch-link">
          Masz już konto? <Link to="/login">Zaloguj się</Link>
        </p>
      </div>
    </div>
  );
}
