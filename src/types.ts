export interface Segment {
  id: string;
  label: string;
  distance: number; // km
  ascent: number; // m
  descent: number; // m
  actualTime?: string; // HH:MM logged time
}

export interface Settings {
  departureTime: string; // "10:21"
  flatSpeed: number; // km/h
  ascentSpeed: number; // m/h vertical (assumption)
  descentSpeed: number; // m/h vertical (assumption)
  restPercentage: number; // %
}

export interface RouteSummary {
  totalDistance: number;
  totalAscent: number;
  totalDescent: number;
  plannedFinish: string;
  actualFinish: string;
  margin: number;
}
