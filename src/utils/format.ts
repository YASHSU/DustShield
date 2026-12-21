export const formatUpdated = (time: string) =>
  new Date(time).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;
