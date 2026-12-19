import type { SharedAuthUser } from '@/app/navigation/roleNavigation';

export type User = SharedAuthUser;

export type Auth = {
    user: User | null;
};
