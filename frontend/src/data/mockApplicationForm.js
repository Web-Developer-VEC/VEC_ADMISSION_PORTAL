
const mockApplicationForm = [
  {
    id: "APP5290",
    applicationNo: "VEC/2026-2027/5290",
    registrationDate: "2026-12-15T09:30:00",
    formStatus: "Incomplete",
    applicationOwner: "Admissions Team A",
    applicationStage: "Application Submitted",
    coursePreference1: "B.Tech Artificial Intelligence",
    coursePreference2: "B.Tech Computer Science",
    basicDetails: {
      admissionYear: "2026-2027",
      programLevel: "Undergraduate",
      admissionType: "Regular",
      department: "Artificial Intelligence",
      studyMode: "Full Time",
      hostelRequired: "No"
    },
    personalDetails: {
      title: "Mr.",
      firstName: "Devesh",
      lastName: "Manogharan",
      email: "deveshmano2006@gmail.com",
      mobile: "+91-9962741791",
      alternateMobile: "",
      gender: "Male",
      dateOfBirth: "2006-05-12",
      category: "General",
      religion: "Hindu",
      aadhaarNumber: "XXXX XXXX 1234",
      bloodGroup: "O+",
      nationality: "Indian"
    },
    parentsDetails: {
      father: {
        name: "Manogharan",
        mobile: "+91-9876543210",
        email: "father@example.com",
        occupation: "Business",
        annualIncome: "3-5 Lakhs"
      },
      mother: {
        name: "Lakshmi",
        mobile: "+91-9876543211",
        email: "mother@example.com",
        occupation: "Homemaker",
        annualIncome: "Below 3 Lakhs"
      }
    },
    guardianDetails: {
      name: "Manogharan",
      relationship: "Father",
      mobile: "+91-9876543210",
      email: "father@example.com",
      occupation: "Business",
      annualIncome: "3-5 Lakhs",
      address: "Chennai",
      city: "Chennai",
      state: "Tamil Nadu",
      pincode: "600001"
    },
    addressDetails: {
      permanent: {
        address: "12, Anna Nagar",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600040"
      },
      temporarySameAsPermanent: true,
      temporary: {
        address: "12, Anna Nagar",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600040"
      }
    },
    academicDetails: {
      tenth: {
        board: "State Board",
        school: "ABC Higher Secondary School",
        year: "2022",
        percentage: "85%"
      },
      twelfth: {
        board: "State Board",
        school: "ABC Higher Secondary School",
        year: "2024",
        physics: "80",
        chemistry: "82",
        mathematics: "90",
        percentage: "84%"
      },
      diploma: null,
      graduation: null,
      entranceExam: null
    },
    uploadDocuments: {
      passportPhoto: "uploaded",
      signature: "uploaded",
      tenthMarksheet: "uploaded",
      twelfthMarksheet: null,
      transferCertificate: null,
      communityCertificate: null,
      incomeCertificate: null,
      idProof: "uploaded"
    }
  },

  {
    id: "APP5289",
    applicationNo: "VEC/2026-2027/5289",
    registrationDate: "2026-12-14T11:20:00",
    formStatus: "Complete",
    applicationOwner: "Admissions Team B",
    applicationStage: "Under Review",
    coursePreference1: "B.Tech Computer Science",
    coursePreference2: "B.Tech Information Technology",
    basicDetails: {
      admissionYear: "2026-2027",
      programLevel: "Undergraduate",
      admissionType: "Regular",
      department: "Computer Science",
      studyMode: "Full Time",
      hostelRequired: "Yes"
    },
    personalDetails: {
      title: "Ms.",
      firstName: "N Faariha",
      lastName: "saraa",
      email: "ameenn866@gmail.com",
      mobile: "+91-6382073094",
      alternateMobile: "+91-9000000001",
      gender: "Female",
      dateOfBirth: "2006-08-20",
      category: "OBC",
      religion: "Islam",
      aadhaarNumber: "XXXX XXXX 2345",
      bloodGroup: "A+",
      nationality: "Indian"
    },
    parentsDetails: {
      father: {
        name: "Ameen",
        mobile: "+91-9000000002",
        email: "father2@example.com",
        occupation: "Private Employee",
        annualIncome: "5-8 Lakhs"
      },
      mother: {
        name: "Fathima",
        mobile: "+91-9000000003",
        email: "mother2@example.com",
        occupation: "Homemaker",
        annualIncome: "Below 3 Lakhs"
      }
    },
    guardianDetails: {
      name: "Ameen",
      relationship: "Father",
      mobile: "+91-9000000002",
      email: "father2@example.com",
      occupation: "Private Employee",
      annualIncome: "5-8 Lakhs",
      address: "Chennai",
      city: "Chennai",
      state: "Tamil Nadu",
      pincode: "600002"
    },
    addressDetails: {
      permanent: {
        address: "Anna Salai",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600002"
      },
      temporarySameAsPermanent: true,
      temporary: {
        address: "Anna Salai",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600002"
      }
    },
    academicDetails: {
      tenth: {
        board: "CBSE",
        school: "XYZ School",
        year: "2022",
        percentage: "91%"
      },
      twelfth: {
        board: "CBSE",
        school: "XYZ School",
        year: "2024",
        physics: "92",
        chemistry: "90",
        mathematics: "95",
        percentage: "92%"
      },
      diploma: null,
      graduation: null,
      entranceExam: null
    },
    uploadDocuments: {
      passportPhoto: "uploaded",
      signature: "uploaded",
      tenthMarksheet: "uploaded",
      twelfthMarksheet: "uploaded",
      transferCertificate: "uploaded",
      communityCertificate: "uploaded",
      incomeCertificate: "uploaded",
      idProof: "uploaded"
    }
  },

  {
    id: "APP5288",
    applicationNo: "VEC/2026-2027/5288",
    registrationDate: "2026-12-13T10:15:00",
    formStatus: "Complete",
    applicationOwner: "Admissions Team A",
    applicationStage: "Approved",
    coursePreference1: "MBA",
    coursePreference2: "MCA",
    basicDetails: {
      admissionYear: "2026-2027",
      programLevel: "Postgraduate",
      admissionType: "Regular",
      department: "Management",
      studyMode: "Full Time",
      hostelRequired: "No"
    },
    personalDetails: {
      title: "Ms.",
      firstName: "SARMILA",
      lastName: "RENU P",
      email: "ensuringlife@gmail.com",
      mobile: "+91-9444022524",
      alternateMobile: "",
      gender: "Female",
      dateOfBirth: "2003-02-10",
      category: "General",
      religion: "Hindu",
      aadhaarNumber: "XXXX XXXX 3456",
      bloodGroup: "B+",
      nationality: "Indian"
    },
    parentsDetails: {
      father: {
        name: "Ramesh",
        mobile: "+91-9000000004",
        email: "ramesh@example.com",
        occupation: "Business",
        annualIncome: "8-10 Lakhs"
      },
      mother: {
        name: "Meena",
        mobile: "+91-9000000005",
        email: "meena@example.com",
        occupation: "Homemaker",
        annualIncome: "Below 3 Lakhs"
      }
    },
    guardianDetails: {
      name: "Ramesh",
      relationship: "Father",
      mobile: "+91-9000000004",
      email: "ramesh@example.com",
      occupation: "Business",
      annualIncome: "8-10 Lakhs",
      address: "Coimbatore",
      city: "Coimbatore",
      state: "Tamil Nadu",
      pincode: "641001"
    },
    addressDetails: {
      permanent: {
        address: "RS Puram",
        city: "Coimbatore",
        state: "Tamil Nadu",
        pincode: "641001"
      },
      temporarySameAsPermanent: true,
      temporary: {
        address: "RS Puram",
        city: "Coimbatore",
        state: "Tamil Nadu",
        pincode: "641001"
      }
    },
    academicDetails: {
      tenth: {
        board: "State Board",
        school: "Government School",
        year: "2018",
        percentage: "88%"
      },
      twelfth: {
        board: "State Board",
        school: "Government School",
        year: "2020",
        physics: "85",
        chemistry: "87",
        mathematics: "90",
        percentage: "87%"
      },
      diploma: null,
      graduation: {
        degree: "B.Com",
        college: "ABC College",
        university: "Bharathiar University",
        year: "2023",
        percentage: "82%"
      },
      entranceExam: null
    },
    uploadDocuments: {
      passportPhoto: "uploaded",
      signature: "uploaded",
      tenthMarksheet: "uploaded",
      twelfthMarksheet: "uploaded",
      transferCertificate: "uploaded",
      communityCertificate: "uploaded",
      incomeCertificate: "uploaded",
      idProof: "uploaded"
    }
  },

  {
    id: "APP5287",
    applicationNo: "VEC/2026-2027/5287",
    registrationDate: "2026-12-12T09:45:00",
    formStatus: "Incomplete",
    applicationOwner: "Admissions Team B",
    applicationStage: "Application Submitted",
    coursePreference1: "B.Tech Electronics and Communication",
    coursePreference2: "B.Tech Electrical Engineering",
    basicDetails: {
      admissionYear: "2026-2027",
      programLevel: "Undergraduate",
      admissionType: "Regular",
      department: "Electronics and Communication",
      studyMode: "Full Time",
      hostelRequired: "Yes"
    },
    personalDetails: {
      title: "Ms.",
      firstName: "REVATHI",
      lastName: "T",
      email: "jaijk2k3@gmail.com",
      mobile: "+91-6651917174",
      alternateMobile: "",
      gender: "Female",
      dateOfBirth: "2006-04-15",
      category: "BC",
      religion: "Hindu",
      aadhaarNumber: "XXXX XXXX 4567",
      bloodGroup: "O+",
      nationality: "Indian"
    },
    parentsDetails: {
      father: {
        name: "Thangaraj",
        mobile: "+91-9000000006",
        email: "father4@example.com",
        occupation: "Farmer",
        annualIncome: "3-5 Lakhs"
      },
      mother: {
        name: "Kavitha",
        mobile: "+91-9000000007",
        email: "mother4@example.com",
        occupation: "Homemaker",
        annualIncome: "Below 3 Lakhs"
      }
    },
    guardianDetails: {
      name: "Thangaraj",
      relationship: "Father",
      mobile: "+91-9000000006",
      email: "father4@example.com",
      occupation: "Farmer",
      annualIncome: "3-5 Lakhs",
      address: "Madurai",
      city: "Madurai",
      state: "Tamil Nadu",
      pincode: "625001"
    },
    addressDetails: {
      permanent: {
        address: "KK Nagar",
        city: "Madurai",
        state: "Tamil Nadu",
        pincode: "625001"
      },
      temporarySameAsPermanent: true,
      temporary: {
        address: "KK Nagar",
        city: "Madurai",
        state: "Tamil Nadu",
        pincode: "625001"
      }
    },
    academicDetails: {
      tenth: {
        board: "State Board",
        school: "ABC School",
        year: "2022",
        percentage: "80%"
      },
      twelfth: {
        board: "State Board",
        school: "ABC School",
        year: "2024",
        physics: "75",
        chemistry: "80",
        mathematics: "78",
        percentage: "78%"
      },
      diploma: null,
      graduation: null,
      entranceExam: null
    },
    uploadDocuments: {
      passportPhoto: "uploaded",
      signature: "uploaded",
      tenthMarksheet: "uploaded",
      twelfthMarksheet: null,
      transferCertificate: null,
      communityCertificate: null,
      incomeCertificate: null,
      idProof: "uploaded"
    }
  },

  {
    id: "APP5286",
    applicationNo: "VEC/2026-2027/5286",
    registrationDate: "2026-12-11T12:30:00",
    formStatus: "Incomplete",
    applicationOwner: "Admissions Team A",
    applicationStage: "Documents Pending",
    coursePreference1: "B.Tech Information Technology",
    coursePreference2: "BCA",
    basicDetails: {
      admissionYear: "2026-2027",
      programLevel: "Undergraduate",
      admissionType: "Regular",
      department: "Information Technology",
      studyMode: "Full Time",
      hostelRequired: "No"
    },
    personalDetails: {
      title: "Ms.",
      firstName: "Jashwanthi",
      lastName: "B.U",
      email: "umeshkanna@gmail.com",
      mobile: "+91-9621508416",
      alternateMobile: "",
      gender: "Female",
      dateOfBirth: "2006-01-18",
      category: "MBC",
      religion: "Hindu",
      aadhaarNumber: "XXXX XXXX 5678",
      bloodGroup: "AB+",
      nationality: "Indian"
    },
    parentsDetails: {
      father: {
        name: "Umesh",
        mobile: "+91-9000000008",
        email: "umesh@example.com",
        occupation: "Private Employee",
        annualIncome: "5-8 Lakhs"
      },
      mother: {
        name: "Kanna",
        mobile: "+91-9000000009",
        email: "kanna@example.com",
        occupation: "Homemaker",
        annualIncome: "Below 3 Lakhs"
      }
    },
    guardianDetails: {
      name: "Umesh",
      relationship: "Father",
      mobile: "+91-9000000008",
      email: "umesh@example.com",
      occupation: "Private Employee",
      annualIncome: "5-8 Lakhs",
      address: "Salem",
      city: "Salem",
      state: "Tamil Nadu",
      pincode: "636001"
    },
    addressDetails: {
      permanent: {
        address: "Fairlands",
        city: "Salem",
        state: "Tamil Nadu",
        pincode: "636001"
      },
      temporarySameAsPermanent: true,
      temporary: {
        address: "Fairlands",
        city: "Salem",
        state: "Tamil Nadu",
        pincode: "636001"
      }
    },
    academicDetails: {
      tenth: {
        board: "CBSE",
        school: "ABC Public School",
        year: "2022",
        percentage: "82%"
      },
      twelfth: {
        board: "CBSE",
        school: "ABC Public School",
        year: "2024",
        physics: "78",
        chemistry: "80",
        mathematics: "82",
        percentage: "80%"
      },
      diploma: null,
      graduation: null,
      entranceExam: null
    },
    uploadDocuments: {
      passportPhoto: "uploaded",
      signature: "uploaded",
      tenthMarksheet: "uploaded",
      twelfthMarksheet: null,
      transferCertificate: null,
      communityCertificate: null,
      incomeCertificate: null,
      idProof: null
    }
  },

  {
    id: "APP5285",
    applicationNo: "VEC/2026-2027/5285",
    registrationDate: "2026-12-10T14:10:00",
    formStatus: "Complete",
    applicationOwner: "Admissions Team C",
    applicationStage: "Approved",
    coursePreference1: "B.Tech Artificial Intelligence",
    coursePreference2: "B.Tech Computer Science",
    basicDetails: {
      admissionYear: "2026-2027",
      programLevel: "Undergraduate",
      admissionType: "Regular",
      department: "Artificial Intelligence",
      studyMode: "Full Time",
      hostelRequired: "Yes"
    },
    personalDetails: {
      title: "Ms.",
      firstName: "Sulekha",
      lastName: "M",
      email: "sulekhavendhan@gmail.com",
      mobile: "+91-7550281493",
      alternateMobile: "",
      gender: "Female",
      dateOfBirth: "2006-03-22",
      category: "BC",
      religion: "Hindu",
      aadhaarNumber: "XXXX XXXX 6789",
      bloodGroup: "B+",
      nationality: "Indian"
    },
    parentsDetails: {
      father: {
        name: "Vendhan",
        mobile: "+91-9000000010",
        email: "vendhan@example.com",
        occupation: "Business",
        annualIncome: "5-8 Lakhs"
      },
      mother: {
        name: "Malathi",
        mobile: "+91-9000000011",
        email: "malathi@example.com",
        occupation: "Homemaker",
        annualIncome: "Below 3 Lakhs"
      }
    },
    guardianDetails: {
      name: "Vendhan",
      relationship: "Father",
      mobile: "+91-9000000010",
      email: "vendhan@example.com",
      occupation: "Business",
      annualIncome: "5-8 Lakhs",
      address: "Chennai",
      city: "Chennai",
      state: "Tamil Nadu",
      pincode: "600003"
    },
    addressDetails: {
      permanent: {
        address: "Velachery",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600042"
      },
      temporarySameAsPermanent: true,
      temporary: {
        address: "Velachery",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600042"
      }
    },
    academicDetails: {
      tenth: {
        board: "State Board",
        school: "Government School",
        year: "2022",
        percentage: "90%"
      },
      twelfth: {
        board: "State Board",
        school: "Government School",
        year: "2024",
        physics: "92",
        chemistry: "91",
        mathematics: "94",
        percentage: "92%"
      },
      diploma: null,
      graduation: null,
      entranceExam: null
    },
    uploadDocuments: {
      passportPhoto: "uploaded",
      signature: "uploaded",
      tenthMarksheet: "uploaded",
      twelfthMarksheet: "uploaded",
      transferCertificate: "uploaded",
      communityCertificate: "uploaded",
      incomeCertificate: "uploaded",
      idProof: "uploaded"
    }
  },

  {
    id: "APP5284",
    applicationNo: "VEC/2026-2027/5284",
    registrationDate: "2026-12-09T10:50:00",
    formStatus: "Incomplete",
    applicationOwner: "Admissions Team B",
    applicationStage: "Application Submitted",
    coursePreference1: "B.Tech Mechanical Engineering",
    coursePreference2: "B.Tech Civil Engineering",
    basicDetails: {
      admissionYear: "2026-2027",
      programLevel: "Undergraduate",
      admissionType: "Regular",
      department: "Mechanical Engineering",
      studyMode: "Full Time",
      hostelRequired: "No"
    },
    personalDetails: {
      title: "Mr.",
      firstName: "Arockia Ashish",
      lastName: "F",
      email: "anujenifer0606@gmail.com",
      mobile: "+91-6383090376",
      alternateMobile: "",
      gender: "Male",
      dateOfBirth: "2005-11-02",
      category: "SC",
      religion: "Christian",
      aadhaarNumber: "XXXX XXXX 7890",
      bloodGroup: "O-",
      nationality: "Indian"
    },
    parentsDetails: {
      father: {
        name: "Francis",
        mobile: "+91-9000000012",
        email: "francis@example.com",
        occupation: "Private Employee",
        annualIncome: "3-5 Lakhs"
      },
      mother: {
        name: "Anu",
        mobile: "+91-9000000013",
        email: "anu@example.com",
        occupation: "Homemaker",
        annualIncome: "Below 3 Lakhs"
      }
    },
    guardianDetails: {
      name: "Francis",
      relationship: "Father",
      mobile: "+91-9000000012",
      email: "francis@example.com",
      occupation: "Private Employee",
      annualIncome: "3-5 Lakhs",
      address: "Tirunelveli",
      city: "Tirunelveli",
      state: "Tamil Nadu",
      pincode: "627001"
    },
    addressDetails: {
      permanent: {
        address: "Palayamkottai",
        city: "Tirunelveli",
        state: "Tamil Nadu",
        pincode: "627002"
      },
      temporarySameAsPermanent: true,
      temporary: {
        address: "Palayamkottai",
        city: "Tirunelveli",
        state: "Tamil Nadu",
        pincode: "627002"
      }
    },
    academicDetails: {
      tenth: {
        board: "State Board",
        school: "St. Mary's School",
        year: "2021",
        percentage: "75%"
      },
      twelfth: {
        board: "State Board",
        school: "St. Mary's School",
        year: "2023",
        physics: "72",
        chemistry: "75",
        mathematics: "70",
        percentage: "73%"
      },
      diploma: null,
      graduation: null,
      entranceExam: null
    },
    uploadDocuments: {
      passportPhoto: "uploaded",
      signature: "uploaded",
      tenthMarksheet: "uploaded",
      twelfthMarksheet: null,
      transferCertificate: null,
      communityCertificate: null,
      incomeCertificate: null,
      idProof: "uploaded"
    }
  },

  {
    id: "APP5283",
    applicationNo: "VEC/2026-2027/5283",
    registrationDate: "2026-12-08T16:25:00",
    formStatus: "Incomplete",
    applicationOwner: "Admissions Team C",
    applicationStage: "Documents Pending",
    coursePreference1: "B.Tech Computer Science",
    coursePreference2: "B.Tech Information Technology",
    basicDetails: {
      admissionYear: "2026-2027",
      programLevel: "Undergraduate",
      admissionType: "Regular",
      department: "Computer Science",
      studyMode: "Full Time",
      hostelRequired: "Yes"
    },
    personalDetails: {
      title: "Mr.",
      firstName: "R.",
      lastName: "Kirthikesh",
      email: "geetharavi2005@gmail.com",
      mobile: "+91-9710251198",
      alternateMobile: "",
      gender: "Male",
      dateOfBirth: "2006-06-05",
      category: "MBC",
      religion: "Hindu",
      aadhaarNumber: "XXXX XXXX 8901",
      bloodGroup: "A+",
      nationality: "Indian"
    },
    parentsDetails: {
      father: {
        name: "Ravi",
        mobile: "+91-9000000014",
        email: "ravi@example.com",
        occupation: "Business",
        annualIncome: "5-8 Lakhs"
      },
      mother: {
        name: "Geetha",
        mobile: "+91-9000000015",
        email: "geetha@example.com",
        occupation: "Homemaker",
        annualIncome: "Below 3 Lakhs"
      }
    },
    guardianDetails: {
      name: "Ravi",
      relationship: "Father",
      mobile: "+91-9000000014",
      email: "ravi@example.com",
      occupation: "Business",
      annualIncome: "5-8 Lakhs",
      address: "Chennai",
      city: "Chennai",
      state: "Tamil Nadu",
      pincode: "600004"
    },
    addressDetails: {
      permanent: {
        address: "Mylapore",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600004"
      },
      temporarySameAsPermanent: true,
      temporary: {
        address: "Mylapore",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600004"
      }
    },
    academicDetails: {
      tenth: {
        board: "CBSE",
        school: "ABC Public School",
        year: "2022",
        percentage: "86%"
      },
      twelfth: {
        board: "CBSE",
        school: "ABC Public School",
        year: "2024",
        physics: "85",
        chemistry: "84",
        mathematics: "88",
        percentage: "86%"
      },
      diploma: null,
      graduation: null,
      entranceExam: null
    },
    uploadDocuments: {
      passportPhoto: "uploaded",
      signature: "uploaded",
      tenthMarksheet: "uploaded",
      twelfthMarksheet: null,
      transferCertificate: null,
      communityCertificate: null,
      incomeCertificate: null,
      idProof: null
    }
  }
];

// Mock API function
export const getMockApplications = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockApplicationForm);
    }, 400);
  });
};

export default mockApplicationForm;
