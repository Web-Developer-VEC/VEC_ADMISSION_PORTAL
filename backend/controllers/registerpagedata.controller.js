
const STATE_CITIES = {
  "Andaman and Nicobar Islands": ["Port Blair"],
  "Andhra Pradesh": ["Anantapur", "Guntur", "Kakinada", "Kurnool", "Nellore", "Rajahmundry", "Tirupati", "Vijayawada", "Visakhapatnam"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Tawang"],
  "Assam": ["Dibrugarh", "Guwahati", "Jorhat", "Nagaon", "Silchar", "Tezpur"],
  "Bihar": ["Bhagalpur", "Darbhanga", "Gaya", "Muzaffarpur", "Patna", "Purnia"],
  "Chandigarh": ["Chandigarh"],
  "Chhattisgarh": ["Bhilai", "Bilaspur", "Durg", "Korba", "Raipur"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"],
  "Delhi": ["Dwarka", "East Delhi", "New Delhi", "North Delhi", "South Delhi", "West Delhi"],
  "Goa": ["Mapusa", "Margao", "Panaji", "Ponda", "Vasco da Gama"],
  "Gujarat": ["Ahmedabad", "Bhavnagar", "Gandhinagar", "Jamnagar", "Rajkot", "Surat", "Vadodara"],
  "Haryana": ["Ambala", "Faridabad", "Gurugram", "Hisar", "Karnal", "Panipat", "Rohtak"],
  "Himachal Pradesh": ["Dharamshala", "Kullu", "Mandi", "Shimla", "Solan"],
  "Jammu and Kashmir": ["Anantnag", "Baramulla", "Jammu", "Srinagar"],
  "Jharkhand": ["Bokaro", "Dhanbad", "Hazaribagh", "Jamshedpur", "Ranchi"],
  "Karnataka": ["Belagavi", "Bengaluru", "Davanagere", "Hubballi-Dharwad", "Kalaburagi", "Mangaluru", "Mysuru", "Shivamogga"],
  "Kerala": ["Alappuzha", "Kannur", "Kochi", "Kollam", "Kottayam", "Kozhikode", "Palakkad", "Thiruvananthapuram", "Thrissur"],
  "Ladakh": ["Kargil", "Leh"],
  "Lakshadweep": ["Kavaratti"],
  "Madhya Pradesh": ["Bhopal", "Gwalior", "Indore", "Jabalpur", "Sagar", "Ujjain"],
  "Maharashtra": ["Aurangabad", "Kolhapur", "Mumbai", "Nagpur", "Nashik", "Pune", "Solapur", "Thane"],
  "Manipur": ["Bishnupur", "Imphal", "Thoubal"],
  "Meghalaya": ["Jowai", "Shillong", "Tura"],
  "Mizoram": ["Aizawl", "Champhai", "Lunglei"],
  "Nagaland": ["Dimapur", "Kohima", "Mokokchung"],
  "Odisha": ["Berhampur", "Bhubaneswar", "Cuttack", "Rourkela", "Sambalpur"],
  "Puducherry": ["Karaikal", "Mahe", "Puducherry", "Yanam"],
  "Punjab": ["Amritsar", "Bathinda", "Jalandhar", "Ludhiana", "Mohali", "Patiala"],
  "Rajasthan": ["Ajmer", "Bikaner", "Jaipur", "Jodhpur", "Kota", "Udaipur"],
  "Sikkim": ["Gangtok", "Gyalshing", "Namchi"],
  "Tamil Nadu": [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore",
    "Dharmapuri", "Dindigul", "Erode", "Hosur", "Kallakurichi",
    "Kancheepuram", "Karur", "Krishnagiri", "Kumbakonam", "Madurai",
    "Mayiladuthurai", "Nagapattinam", "Nagercoil", "Namakkal", "Nilgiris",
    "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem",
    "Sivakasi", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi",
    "Tiruchirappalli", "Tirunelveli", "Tirupattur", "Tiruppur",
    "Tiruvallur", "Vellore", "Villupuram", "Virudhunagar"
  ],
  "Telangana": ["Hyderabad", "Karimnagar", "Khammam", "Nizamabad", "Secunderabad", "Warangal"],
  "Tripura": ["Agartala", "Dharmanagar", "Udaipur"],
  "Uttar Pradesh": ["Agra", "Aligarh", "Bareilly", "Ghaziabad", "Kanpur", "Lucknow", "Meerut", "Noida", "Prayagraj", "Varanasi"],
  "Uttarakhand": ["Dehradun", "Haldwani", "Haridwar", "Nainital", "Rishikesh", "Roorkee"],
  "West Bengal": ["Asansol", "Durgapur", "Howrah", "Kharagpur", "Kolkata", "Siliguri"]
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
