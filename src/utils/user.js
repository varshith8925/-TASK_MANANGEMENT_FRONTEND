export const displayName = (user) => {
    if (!user) return 'Unassigned';
    return user.name || user.email?.split('@')[0] || 'User';
};

export const initials = (user) => displayName(user).slice(0, 2).toUpperCase();
