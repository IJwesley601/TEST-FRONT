'use client';

import { SettingsView } from '@/components/major/settings-view';
import { useRouter } from 'next/navigation';

export default function NurseSettingsPage() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <SettingsView onBack={() => router.push('/dashboard')} />
        </div>
    );
}
