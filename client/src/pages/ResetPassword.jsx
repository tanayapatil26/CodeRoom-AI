
import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit(e) {
        e.preventDefault();
        setMessage('');
        setError('');

        if (!token) {
            setError('This password reset link is invalid or incomplete.');
            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setBusy(true);
        try {
            const result = await api('/auth/reset-password', {
                method: 'POST',
                body: { token, password },
            });
            setMessage(result.message || 'Password reset successfully.');
            setTimeout(() => navigate('/login', { replace: true }), 2000);
        } catch (err) {
            setError(err.message || 'Unable to reset password. Request a new link.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="grid min-h-full place-items-center px-4">
            <form
                onSubmit={submit}
                className="w-full max-w-sm rounded-lg border border-line bg-white p-6"
                noValidate
            >
                <h1 className="mb-2 text-2xl font-bold">Reset your password</h1>
                <p className="mb-5 text-sm text-muted">
                    Choose a new password for your CodeRoom AI account.
                </p>

                <div className="mb-3">
                    <label className="label" htmlFor="password">New password</label>
                    <input
                        id="password"
                        type="password"
                        className="input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="label" htmlFor="confirmPassword">Confirm new password</label>
                    <input
                        id="confirmPassword"
                        type="password"
                        className="input"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                </div>

                {error && <p role="alert" className="mb-3 text-sm text-danger">{error}</p>}
                {message && <p role="status" className="mb-3 text-sm text-green-700">{message}</p>}

                <button className="btn-primary w-full" disabled={busy || !token}>
                    {busy ? 'Please wait…' : 'Reset password'}
                </button>

                <p className="mt-4 text-center text-sm text-muted">
                    Remembered your password?{' '}
                    <Link className="text-cobalt underline" to="/login">Sign in</Link>
                </p>
            </form>
        </div>
    );
}
