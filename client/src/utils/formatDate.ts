// "2026-12-02T05:18:48.573Z" → "Dec 2, 2026, 5:18 AM" (in the viewer's own language and time)
const formatDate = (isoString: string) => {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

export default formatDate;
