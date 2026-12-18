const bcrypt = require("bcryptjs");
const { mongoose } = require("../../config/db");

// GET /api/profile?email=u.hemandkumaar@gmail.com
const getProfile = async (req, res) => {
  try {
    const rawEmail = req.query.email || req.params.email || req.user?.email;

    if (!rawEmail) {
      console.error("[ERROR] Get profile: Email parameter is required");
      return res.status(400).json({ error: "Email query parameter is required" });
    }

    const cleanEmail = rawEmail.toString().toLowerCase().trim();
    const usersCollection = mongoose.connection.collection("Users");
    const applicationsCollection = mongoose.connection.collection("Applications");

    const user = await usersCollection.findOne(
      { email: cleanEmail },
      { projection: { password: 0, otp: 0, otpExpiresAt: 0 } }
    );

    if (!user) {
      console.error("[ERROR] Get profile: User not found ->", cleanEmail);
      return res.status(404).json({ error: "User profile not found" });
    }

    let alternateMobile = user.alternateMobile || "";
    if (!alternateMobile) {
      const application = await applicationsCollection.findOne(
        { "personalDetails.basicInfo.email": cleanEmail },
        { projection: { "personalDetails.basicInfo.alternateMobile": 1 } }
      );
      alternateMobile = application?.personalDetails?.basicInfo?.alternateMobile || "";
    }

    const profileData = {
      _id: user._id,
      name: user.name || "",
      email: user.email || cleanEmail,
      countryCode: user.countryCode || "+91",
      phone: user.phone || "",
      alternateMobile,
      state: user.state || "",
      city: user.city || "",
      program: user.program || "",
      course: user.course || "",
    };

    console.log("[SUCCESS] Fetched profile for:", cleanEmail);
    return res.json(profileData);
  } catch (error) {
    console.error("[ERROR] Failed to fetch profile:", error.message);
    return res.status(500).json({
      error: "Failed to fetch profile",
      details: error.message,
    });
  }
};

// PUT /api/profile/update
const updateProfile = async (req, res) => {
  try {
    const {
      name,
      email,
      countryCode,
      phone,
      alternateMobile,
      state,
      city,
      program,
      course,
      currentPassword,
      newPassword,
    } = req.body;

    if (!name || !email || !countryCode || !phone || !state || !city || !program || !course) {
      console.error("[ERROR] Update profile: Missing required fields");
      return res.status(400).json({
        error: "Required fields: name, email, countryCode, phone, state, city, program, course",
      });
    }

    const cleanEmail = email.toString().toLowerCase().trim();
    const usersCollection = mongoose.connection.collection("Users");
    const user = await usersCollection.findOne({ email: cleanEmail });

    if (!user) {
      console.error("[ERROR] Update profile: User not found ->", cleanEmail);
      return res.status(404).json({ error: "User profile not found" });
    }

    const updateFields = {
      name: name.toString().trim(),
      countryCode: countryCode.toString().trim(),
      phone: phone.toString().trim(),
      alternateMobile: alternateMobile ? alternateMobile.toString().trim() : "",
      state: state.toString().trim(),
      city: city.toString().trim(),
      program: program.toString().trim(),
      course: course.toString().trim(),
      updatedAt: new Date(),
    };

    if (newPassword && newPassword.toString().trim() !== "") {
      if (!currentPassword) {
        console.error("[ERROR] Update profile: Current password required for", cleanEmail);
        return res.status(400).json({
          error: "Current password is required to set a new password",
        });
      }

      if (!user.password) {
        console.error("[ERROR] Update profile: No existing password set for", cleanEmail);
        return res.status(400).json({
          error: "No password set on this account",
        });
      }

      const isMatch = await bcrypt.compare(currentPassword.toString(), user.password);
      if (!isMatch) {
        console.error("[ERROR] Update profile: Incorrect current password for", cleanEmail);
        return res.status(401).json({ error: "Current password is incorrect" });
      }

      updateFields.password = await bcrypt.hash(newPassword.toString(), 10);
    }

    await usersCollection.updateOne({ _id: user._id }, { $set: updateFields });

    const { password, ...safeFields } = updateFields;

    console.log("[SUCCESS] Profile updated for:", cleanEmail);
    return res.json({
      message: "Profile updated successfully",
      data: {
        _id: user._id,
        email: cleanEmail,
        ...safeFields,
      },
    });
  } catch (error) {
    console.error("[ERROR] Failed to update profile:", error.message);
    return res.status(500).json({
      error: "Failed to update profile",
      details: error.message,
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
