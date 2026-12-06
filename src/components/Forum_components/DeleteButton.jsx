import { useState } from 'react';

function DeleteButton({ label = 'Delete', confirmLabel = 'Confirm delete', onConfirm }) {
    const [confirming, setConfirming] = useState(false);
    const [working, setWorking] = useState(false);
    const [error, setError] = useState('');

    async function handleConfirm() {
        setWorking(true);
        setError('');
        try {
            await onConfirm();
        } catch (err) {
            setError(err.message);
        }
        setWorking(false);
        setConfirming(false);
    }

    if (!confirming) {
        return (
            <>
                <button onClick={() => setConfirming(true)}>{label}</button>
                {error && <span role="alert">{error}</span>}
            </>
        );
    }

    return (
        <>
            <button onClick={handleConfirm} disabled={working}>
                {working ? 'Deleting...' : confirmLabel}
            </button>
            <button onClick={() => setConfirming(false)} disabled={working}>Cancel</button>
        </>
    );
}

export default DeleteButton;
