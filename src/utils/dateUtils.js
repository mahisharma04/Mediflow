import { 
  format, 
  differenceInDays, 
  addDays, 
  isWithinInterval, 
  startOfToday,
  parseISO,
  subDays
} from 'date-fns';

export const formatDate = (dateString, formatStr = 'MMM dd, yyyy') => {
  if (!dateString) return 'N/A';
  return format(new Date(dateString), formatStr);
};

export const formatFullDate = (date) => {
  return format(date || new Date(), 'eeee, MMMM dd, yyyy');
};

export const getDaysUntilExpiry = (expiryDate) => {
  return differenceInDays(new Date(expiryDate), startOfToday());
};

export const isExpiringSoon = (expiryDate, days = 60) => {
  const diff = getDaysUntilExpiry(expiryDate);
  return diff >= 0 && diff <= days;
};

export const daysBetween = (date1, date2) => {
  return differenceInDays(new Date(date2), new Date(date1));
};

export const addDaysToDate = (date, n) => {
  return addDays(new Date(date), n);
};

export const isWithinDays = (date, days) => {
  const diff = Math.abs(differenceInDays(new Date(date), startOfToday()));
  return diff <= days;
};

export const getLastNDays = (n) => {
  const dates = [];
  const today = startOfToday();
  for (let i = 0; i < n; i++) {
    dates.push(format(subDays(today, i), 'yyyy-MM-dd'));
  }
  return dates.reverse();
};

export const getTimeAgo = (timestamp) => {
  const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
  
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " min ago";
  
  return "just now";
};
