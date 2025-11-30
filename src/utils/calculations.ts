export const parseTime = (timeStr: string): number => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
};

export const formatTime = (minutes: number): string => {
  let m = Math.round(minutes);
  let h = Math.floor(m / 60);
  m = m % 60;
  // Handle overflow of 24h if needed, or just keep growing? 
  // The design shows "21:45", implying 24h format.
  h = h % 24;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

export const calculateDurationMinutes = (
  distance: number, // km
  ascent: number, // m
  descent: number, // m
  _flatSpeed: number, // km/h (not used in new formula)
  _ascentSpeed: number, // m/h (not used in new formula)
  _descentSpeed: number, // m/h (not used in new formula)
  _restPercent: number // % (not used in new formula)
): number => {
  // Calculate descent angle in degrees
  let descent_deg = 0;
  if (distance > 0 && descent > 0) {
    // Grade percentage: (descent / distance) / 10
    const gradePercent = (descent / distance) / 10;
    // Convert to degrees: degrees = arctan(grade% / 100) × (180 / π)
    const gradeDecimal = gradePercent / 100;
    descent_deg = Math.atan(gradeDecimal) * (180 / Math.PI);
  }
  
  // Calculate base time components (in hours)
  const tDistance = distance / 5;
  const tAscent = ascent / 600;
  
  // Calculate descent time adjustment
  let tDescent = 0;
  if (descent_deg < 5) {
    tDescent = 0;
  } else if (descent_deg <= 12) {
    tDescent = -(descent / 1800);
  } else {
    tDescent = +(descent / 1800);
  }
  
  // Total time in hours
  const totalHours = tDistance + tAscent + tDescent;
  
  // Convert to minutes
  const totalMinutes = totalHours * 60;
  
  // Return total minutes (rest percentage not included in new formula)
  return totalMinutes;
};

export const formatDuration = (minutes: number): string => {
  const totalMinutes = Math.round(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  
  if (hours === 0) {
    return `${mins} min`;
  }
  
  return `${hours}:${mins.toString().padStart(2, '0')} hr`;
};

