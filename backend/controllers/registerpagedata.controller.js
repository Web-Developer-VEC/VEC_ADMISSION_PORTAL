const STATE_CITIES = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Tirupati", "Rajahmundry", "Kakinada", "Anantapur"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Tawang"],
  "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tezpur"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Durg"],
  "Goa": ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Gandhinagar"],
  "Haryana": ["Gurugram", "Faridabad", "Panipat", "Ambala", "Karnal", "Hisar", "Rohtak"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan", "Mandi", "Kullu"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh"],
  "Karnataka": ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi-Dharwad", "Belagavi", "Kalaburagi", "Davanagere", "Shivamogga"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Kannur", "Palakkad", "Alappuzha", "Kottayam"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad", "Solapur", "Kolhapur"],
  "Manipur": ["Imphal", "Thoubal", "Bishnupur"],
  "Meghalaya": ["Shillong", "Tura", "Jowai"],
  "Mizoram": ["Aizawl", "Lunglei", "Champhai"],
  "Nagaland": ["Kohima", "Dimapur", "Mokokchung"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner", "Ajmer"],
  "Sikkim": ["Gangtok", "Namchi", "Gyalshing"],
  "Tamil Nadu": [
    "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli",
    "Tiruppur", "Vellore", "Erode", "Thoothukudi", "Thanjavur", "Dindigul",
    "Kancheepuram", "Tiruvallur", "Chengalpattu", "Cuddalore", "Hosur", "Nagercoil",
    "Karur", "Namakkal", "Sivakasi", "Kumbakonam", "Villupuram", "Pudukkottai",
    "Krishnagiri", "Dharmapuri", "Virudhunagar", "Nagapattinam", "Ranipet",
    "Tirupattur", "Kallakurichi", "Tenkasi", "Ariyalur", "Perambalur",
    "Mayiladuthurai", "Theni", "Ramanathapuram", "Nilgiris"
  ],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam", "Secunderabad"],
  "Tripura": ["Agartala", "Udaipur", "Dharmanagar"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Varanasi", "Meerut", "Prayagraj", "Bareilly", "Noida", "Aligarh"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Roorkee", "Haldwani", "Rishikesh", "Nainital"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri", "Kharagpur"],
  "Andaman and Nicobar Islands": ["Port Blair"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"],
  "Delhi": ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "Dwarka"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla"],
  "Ladakh": ["Leh", "Kargil"],
  "Lakshadweep": ["Kavaratti"],
  "Puducherry": ["Puducherry", "Karaikal", "Mahe", "Yanam"]
};

const PROGRAM_COURSES = {
  UG: [
    "B.E Automobile Engineering",
    "B.E Civil Engineering",
    "B.E Computer Science & Engineering",
    "B.E Computer Science & Engineering (Cyber Security)",
    "B.E Electronics and Communication Engineering",
    "B.E Electrical and Electronics Engineering",
    "B.E Electronics & Instrumentation Engineering",
    "B.E Mechanical Engineering",
    "B.Tech Artificial Intelligence & Data Science",
    "B.Tech Information Technology"
  ],
  PG: [
    "M.E Computer Science & Engineering",
    "Master of Business Administration (MBA)"
  ],
  "Ph.D": [
    "Computer Science and Engineering",
    "Information Technology",
    "Electronics and Communication Engineering",
    "Electrical and Electronics Engineering",
    "Mechanical Engineering",
    "Physics"
  ]
};

// GET /api/master — Fetch all states, cities, programs, and courses in one call
const getAllMasterData = (req, res) => {
  try {
    const states = Object.keys(STATE_CITIES);
    const programs = Object.keys(PROGRAM_COURSES);

    console.log("[SUCCESS] Fetched master dropdown data");
    return res.json({
      states,
      stateCities: STATE_CITIES,
      programs,
      programCourses: PROGRAM_COURSES
    });
  } catch (error) {
    console.error("[ERROR] Failed to fetch master data:", error.message);
    return res.status(500).json({ error: "Failed to fetch master data" });
  }
};

// GET /api/master/cities?state=Tamil%20Nadu
const getCitiesByState = (req, res) => {
  try {
    const { state } = req.query;
    if (!state) {
      return res.status(400).json({ error: "State query parameter is required" });
    }

    const matchedState = Object.keys(STATE_CITIES).find(
      (s) => s.toLowerCase() === state.trim().toLowerCase()
    );

    if (!matchedState) {
      return res.status(404).json({ error: `No cities found for state: ${state}` });
    }

    return res.json({
      state: matchedState,
      cities: STATE_CITIES[matchedState]
    });
  } catch (error) {
    console.error("[ERROR] Failed to fetch cities:", error.message);
    return res.status(500).json({ error: "Failed to fetch cities" });
  }
};

// GET /api/master/courses?program=UG
const getCoursesByProgram = (req, res) => {
  try {
    const { program } = req.query;
    if (!program) {
      return res.status(400).json({ error: "Program query parameter is required" });
    }

    const normalized = program.trim().toLowerCase().replace(/\./g, "");
    const matchedProgram = Object.keys(PROGRAM_COURSES).find(
      (p) => p.toLowerCase().replace(/\./g, "") === normalized
    );

    if (!matchedProgram) {
      return res.status(404).json({ error: `No courses found for program: ${program}` });
    }

    return res.json({
      program: matchedProgram,
      courses: PROGRAM_COURSES[matchedProgram]
    });
  } catch (error) {
    console.error("[ERROR] Failed to fetch courses:", error.message);
    return res.status(500).json({ error: "Failed to fetch courses" });
  }
};

module.exports = {
  getAllMasterData,
  getCitiesByState,
  getCoursesByProgram
};
