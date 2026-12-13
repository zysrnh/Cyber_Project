import { TavernBarAuthScene } from '@/Components/Auth/TavernBarAuthScene';

interface RegisterPageProps {
    prefillCode?: string;
}

export default function Register({ prefillCode = '' }: RegisterPageProps) {
    return <TavernBarAuthScene initialTab="register" prefillCode={prefillCode} />;
}
