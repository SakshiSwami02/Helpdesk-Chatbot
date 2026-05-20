import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const d = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}m ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}h ago`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days}d ago`;
  } else {
    return formatDate(date);
  }
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    admissions: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    fees: 'bg-green-500/10 text-green-600 dark:text-green-400',
    hostel: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    placements: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    scholarships: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
    exams: 'bg-red-500/10 text-red-600 dark:text-red-400',
    departments: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    contact: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
    facilities: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    faculty: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    general: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
  };
  
  return colors[category] || colors.general;
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    admissions: 'GraduationCap',
    fees: 'Wallet',
    hostel: 'Home',
    placements: 'Briefcase',
    scholarships: 'Award',
    exams: 'FileText',
    departments: 'Building',
    contact: 'Phone',
    facilities: 'Settings',
    faculty: 'Users',
    general: 'HelpCircle',
  };
  
  return icons[category] || 'HelpCircle';
}
