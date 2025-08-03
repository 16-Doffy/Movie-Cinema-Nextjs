export const calculateAge = (dateOfBirth: string): number => {
  const today = new Date();
  const birth = new Date(dateOfBirth);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

export const splitDateTime = (isoString: string): { date: string; time: string } => {
  if (!isoString || typeof isoString !== 'string' || !isoString.includes("T")) {
    return { date: "Invalid Date", time: "" };
  }

  const [datePart, timePart] = isoString.split("T");
  const [year, month, day] = datePart.split("-");
  const formattedDate = `${day}/${month}/${year}`;
  const time = timePart?.substring(0, 5) ?? "";

  return { date: formattedDate, time };
};