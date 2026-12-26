import { useNavigate } from 'react-router-dom';
import { db } from '../lib/db';
import { today } from '../lib/dates';
import ProfileForm from '../components/ProfileForm';
import { Screen } from '../components/ui';

export default function Onboarding() {
  const nav = useNavigate();
  return (
    <Screen title="Welcome to Platewise" sub="Set up your profile">
      <div className="night flex flex-col gap-1.5 p-4 text-sm">
        <span className="font-display text-lg font-bold text-neon">Free, private, on your phone</span>
        <span className="text-soft">Food photos are recognised on this device and nutrition comes from the UK CoFID food tables, with EU (EFSA) daily targets. Nothing is uploaded and there's no account.</span>
      </div>
      <ProfileForm submitLabel="Start tracking" onSave={async (p) => {
        await db.profile.put({ ...p, createdAt: Date.now() });
        await db.weights.put({ date: today(), kg: p.weightKg });
        nav('/', { replace: true });
      }} />
    </Screen>
  );
}
