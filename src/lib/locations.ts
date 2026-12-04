export const LOCATION_DATA: Record<string, Record<string, string[]>> = {
  India: {
    Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Other"],
    Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Other"],
    Delhi: ["New Delhi", "North Delhi", "South Delhi", "Dwarka", "Other"],
    "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Other"],
    Telangana: ["Hyderabad", "Warangal", "Nizamabad", "Other"],
    Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Other"],
    "Uttar Pradesh": ["Lucknow", "Noida", "Kanpur", "Varanasi", "Other"],
    "West Bengal": ["Kolkata", "Howrah", "Siliguri", "Durgapur", "Other"],
    Rajasthan: ["Jaipur", "Udaipur", "Jodhpur", "Kota", "Other"],
    Other: ["Other"],
  },
  "United States": {
    California: ["San Francisco", "Los Angeles", "San Diego", "San Jose", "Other"],
    "New York": ["New York City", "Buffalo", "Rochester", "Albany", "Other"],
    Texas: ["Austin", "Dallas", "Houston", "San Antonio", "Other"],
    Washington: ["Seattle", "Bellevue", "Tacoma", "Spokane", "Other"],
    Florida: ["Miami", "Orlando", "Tampa", "Jacksonville", "Other"],
    Illinois: ["Chicago", "Aurora", "Naperville", "Other"],
    Other: ["Other"],
  },
  "United Kingdom": {
    England: ["London", "Manchester", "Birmingham", "Leeds", "Other"],
    Scotland: ["Edinburgh", "Glasgow", "Aberdeen", "Other"],
    Wales: ["Cardiff", "Swansea", "Newport", "Other"],
    "Northern Ireland": ["Belfast", "Derry", "Other"],
    Other: ["Other"],
  },
  Canada: {
    Ontario: ["Toronto", "Ottawa", "Mississauga", "Waterloo", "Other"],
    "British Columbia": ["Vancouver", "Victoria", "Burnaby", "Other"],
    Quebec: ["Montreal", "Quebec City", "Laval", "Other"],
    Alberta: ["Calgary", "Edmonton", "Other"],
    Other: ["Other"],
  },
  Australia: {
    "New South Wales": ["Sydney", "Newcastle", "Wollongong", "Other"],
    Victoria: ["Melbourne", "Geelong", "Ballarat", "Other"],
    Queensland: ["Brisbane", "Gold Coast", "Cairns", "Other"],
    "Western Australia": ["Perth", "Fremantle", "Other"],
    Other: ["Other"],
  },
  Germany: {
    Bavaria: ["Munich", "Nuremberg", "Augsburg", "Other"],
    Berlin: ["Berlin", "Other"],
    "North Rhine-Westphalia": ["Cologne", "Düsseldorf", "Dortmund", "Other"],
    "Baden-Württemberg": ["Stuttgart", "Karlsruhe", "Heidelberg", "Other"],
    Other: ["Other"],
  },
  Singapore: {
    Central: ["Singapore City", "Orchard", "Marina Bay", "Other"],
    East: ["Tampines", "Bedok", "Pasir Ris", "Other"],
    West: ["Jurong", "Clementi", "Bukit Batok", "Other"],
    Other: ["Other"],
  },
  Other: {
    Other: ["Other"],
  },
};

export function getCountries(): string[] {
  return Object.keys(LOCATION_DATA);
}

export function getStates(country: string): string[] {
  const states = LOCATION_DATA[country];
  if (!states) return ["Other"];
  return Object.keys(states);
}

export function getCities(country: string, state: string): string[] {
  const states = LOCATION_DATA[country];
  if (!states) return ["Other"];
  const cities = states[state];
  if (!cities) return ["Other"];
  return cities;
}
